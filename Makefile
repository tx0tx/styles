SHELL := /usr/bin/env bash
# GNU make 3.81, which macOS ships, ignores .SHELLFLAGS. Every multi-step
# recipe therefore exits explicitly on failure instead of relying on -e.
.SHELLFLAGS := -euo pipefail -c
.DEFAULT_GOAL := help

NODE_MIN_MAJOR := 24

# Tools are installed here at pinned versions and never taken from PATH.
LOCALBIN ?= $(CURDIR)/bin

# Node is pinned by .node-version (which Renovate updates) and installed into
# LOCALBIN from nodejs.org with its published SHA-256 checked, so every machine
# and CI run the same Node whatever the system has.
NODE_VERSION := $(shell cat $(CURDIR)/.node-version)
NODE_OS := $(shell uname -s | tr '[:upper:]' '[:lower:]')
NODE_ARCH := $(subst x86_64,x64,$(subst aarch64,arm64,$(shell uname -m)))
NODE_DIST := node-v$(NODE_VERSION)-$(NODE_OS)-$(NODE_ARCH)
NODE_DIR := $(LOCALBIN)/$(NODE_DIST)
NODE ?= $(NODE_DIR)/bin/node
NPM ?= $(NODE_DIR)/bin/npm
# pnpm, Trunk and package scripts start node from PATH, so the pinned one goes first.
export PATH := $(NODE_DIR)/bin:$(PATH)

# renovate: datasource=npm depName=pnpm
PNPM_VERSION ?= 12.23.0
# renovate: datasource=npm depName=@trunkio/launcher
TRUNK_LAUNCHER_VERSION ?= 1.3.4

PNPM ?= $(LOCALBIN)/pnpm-$(PNPM_VERSION)
TRUNK ?= $(LOCALBIN)/trunk-$(TRUNK_LAUNCHER_VERSION)
# renovate: datasource=npm depName=@anthropic-ai/claude-code
CLAUDE_CODE_VERSION ?= 2.1.332
CLAUDE_BIN := $(LOCALBIN)/claude-$(CLAUDE_CODE_VERSION)

STYLES := @tx0tx/styles
MCP := @tx0tx/styles-mcp
CLI := @tx0tx/styles-cli
GALLERY := @tx0tx/styles-gallery
FIXTURES := $(filter-out fixtures/_shared,$(wildcard fixtures/*))
# Stylesheet and data exports have no types for attw to resolve.
ATTW_NON_JS_ENTRYPOINTS := styles.css styles.unlayered.css charts.css charts.unlayered.css marketing.css marketing.unlayered.css tokens.css tokens.json manifest.json llms.txt \
	brand.json compat/shadcn.css tailwind.css package.json
GENERATED := packages/styles/src/tokens/tokens.generated.css \
	packages/styles/src/tokens/tokens.generated.json \
	packages/styles/src/tokens/tokens.generated.ts \
	packages/styles/src/styles.generated.css \
	packages/styles/src/charts.generated.css \
	packages/styles/src/marketing.generated.css \
	packages/styles/src/components/index.generated.ts \
	packages/styles/src/charts/index.generated.ts \
	packages/styles/src/charts/financial/index.generated.ts \
	packages/styles/manifest.generated.json \
	packages/styles/llms.generated.txt \
	packages/styles/brand.generated.json
INSTALL_STAMP := node_modules/.install-stamp
PACKAGE_JSONS := package.json $(wildcard packages/*/package.json apps/*/package.json)

# npm-install-tool installs an npm-distributed CLI into LOCALBIN under a
# versioned name, so a version bump reinstalls and an unchanged version is a
# no-op.
# $(1) = versioned binary path, $(2) = package, $(3) = version, $(4) = bin name
define npm-install-tool
@[ -x "$(1)" ] || { \
	echo "installing $(2)@$(3)"; \
	$(NPM) install --silent --no-save --no-package-lock --no-audit --no-fund \
		--prefix "$(1).d" "$(2)@$(3)" || exit 1; \
	ln -sf "$(1).d/node_modules/.bin/$(4)" "$(1)" || exit 1; \
}
endef

# pnpm-run runs a package script through the pinned pnpm.
# $(1) = workspace package name, $(2) = script, $(3) = extra arguments
define pnpm-run
$(PNPM) --filter "$(1)" run $(2) $(3)
endef

# for-each-fixture runs a command in every fixture app directory.
# $(1) = command
define for-each-fixture
@for dir in $(FIXTURES); do \
	echo "==> $$dir: $(1)"; \
	( cd "$$dir" && $(1) ) || exit 1; \
done
endef

# require-var fails with a usage hint when a variable is empty.
# $(1) = variable name
define require-var
@[ -n "$($(1))" ] || { echo "usage: make $@ $(1)=<value>"; exit 1; }
endef

# require-clean-tree fails when the given paths are untracked or differ from
# the index, so staged files pass and unstaged regeneration does not.
# $(1) = paths, $(2) = hint shown on failure
define require-clean-tree
@{ git ls-files --error-unmatch -- $(1) >/dev/null && git diff --exit-code --stat -- $(1); } || { \
	echo "$(2)"; \
	exit 1; \
}
endef

##@ General

.PHONY: help
help: ## Show this help.
	@awk 'BEGIN { FS = ":.*##"; printf "Usage:\n  make \033[36m<target>\033[0m\n" } \
		/^[a-zA-Z0-9_-]+:.*##/ { printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2 } \
		/^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) }' $(MAKEFILE_LIST)

.PHONY: check-node
check-node: | $(NODE) ## Verify the pinned Node.js is installed and supported.
	@major="$$($(NODE) -p 'process.versions.node.split(".")[0]')"; \
	[ "$$major" -ge $(NODE_MIN_MAJOR) ] || { \
		echo "Node >= $(NODE_MIN_MAJOR) required, found $$($(NODE) -v)"; exit 1; \
	}

.PHONY: install
install: $(INSTALL_STAMP) ## Install workspace dependencies.

$(INSTALL_STAMP): $(PACKAGE_JSONS) pnpm-workspace.yaml pnpm-lock.yaml .pnpmfile.cjs .npmrc | $(PNPM)
	@$(MAKE) check-node
	$(PNPM) install $(if $(CI),--frozen-lockfile,)
	@touch "$@"

.PHONY: ci
ci: lint generate-check typecheck test test-react18 pack-check mcp-inspect test-consumers gallery-budget test-e2e agent-verify-check examples-check ## Run everything CI runs.

##@ Development

.PHONY: gallery
gallery: build ## Serve the gallery and brand book. BRAND=path/to/brand.tsx previews another brand (default export); THEME=path/to/theme.css applies a theme stylesheet.
	JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" JP_GALLERY_THEME="$(if $(THEME),$(abspath $(THEME)),)" $(call pnpm-run,$(GALLERY),dev)

.PHONY: gallery-build
gallery-build: build brand-assets ## Build the static gallery site (renders brand assets first).
	$(call pnpm-run,$(GALLERY),build)

.PHONY: new-component
new-component: $(INSTALL_STAMP) ## Scaffold a component: make new-component NAME=date-picker CATEGORY=forms
	$(call require-var,NAME)
	$(call require-var,CATEGORY)
	$(NODE) tools/scaffold.ts "$(NAME)" "$(CATEGORY)"
	@$(MAKE) generate

.PHONY: mcp
mcp: build ## Run the MCP server over stdio.
	$(NODE) packages/mcp/dist/bin.js

.PHONY: mcp-inspect
mcp-inspect: build ## Smoke-test every MCP tool against the built manifest.
	$(NODE) tools/mcp-smoke.ts

##@ Build

.PHONY: generate
generate: $(INSTALL_STAMP) ## Regenerate tokens, CSS entry points and the component manifest.
	$(NODE) tools/tokens.ts
	$(NODE) tools/entries.ts
	$(NODE) tools/manifest.ts
	$(NODE) tools/brand.ts
	$(NODE) tools/llms.ts

.PHONY: generate-check
generate-check: generate ## Fail if generated files are stale.
	$(call require-clean-tree,$(GENERATED),generated files are stale: run 'make generate' and commit the result)

.PHONY: build
build: generate ## Build every package.
	$(call pnpm-run,$(STYLES),build)
	$(call pnpm-run,$(MCP),build)
	$(call pnpm-run,$(CLI),build)

.PHONY: brand-assets
brand-assets: build playwright-install ## Render favicons, app icons and social images into apps/gallery/brand-assets/.
	$(NODE) tools/brand-assets.ts

.PHONY: clean
clean: ## Remove build output, dependencies and installed tools.
	rm -rf "$(LOCALBIN)" node_modules packages/*/node_modules apps/*/node_modules \
		dist packages/*/dist apps/*/dist coverage \
		$(foreach dir,$(FIXTURES),$(dir)/node_modules $(dir)/vendor $(dir)/out $(dir)/.next)

##@ Quality

# charlotte-backlog comes from Charlotte's repository (`make backlog-install` there).
BACKLOG ?= charlotte-backlog

.PHONY: backlog-check
backlog-check: ## Validate the work graph in tasks/backlog (drafts fail until groomed).
	$(BACKLOG) check

.PHONY: backlog-plan
backlog-plan: ## Show the work graph's waves, critical path and findings.
	$(BACKLOG) plan

.PHONY: agent-verify
agent-verify: build ## Check a page against E-004: make agent-verify PAGE=src/page.tsx
	$(call require-var,PAGE)
	$(NODE) tools/agent-verify.ts "$(PAGE)"

.PHONY: agent-verify-check
agent-verify-check: build ## Prove agent-verify accepts a good page and rejects bad ones.
	$(NODE) tools/agent-verify-check.ts

.PHONY: examples-check
examples-check: build ## Typecheck every published example and recipe against the built package.
	$(NODE) tools/examples-check.ts

CLAUDE ?= $(CLAUDE_BIN)
AGENT_MODEL ?= sonnet
AGENT_BUDGET_USD ?= 2
AGENT_FLAGS ?=
DRY_RUN ?=

.PHONY: agent-check
agent-check: build | $(CLAUDE_BIN) ## Have a Claude Code agent restricted to the MCP server build each goal (paid API).
	CLAUDE="$(CLAUDE)" AGENT_MODEL="$(AGENT_MODEL)" AGENT_BUDGET_USD="$(AGENT_BUDGET_USD)" AGENT_FLAGS="$(AGENT_FLAGS)" DRY_RUN="$(DRY_RUN)" $(NODE) tools/agent-check.ts

.PHONY: gallery-budget
gallery-budget: gallery-build ## Fail if the gallery's first load grows past its gzip budget.
	$(NODE) tools/gallery-budget.ts

.PHONY: fmt
fmt: | $(TRUNK) ## Format everything.
	$(TRUNK) fmt --all

.PHONY: lint
lint: | $(TRUNK) ## Lint everything (biome, actionlint, yamllint, secrets).
	$(TRUNK) check --all --no-fix $(if $(CI),--ci,)

.PHONY: typecheck
typecheck: generate ## Type-check every package and the build tooling.
	$(PNPM) -r run typecheck
	$(PNPM) exec tsc -p tools/tsconfig.json

##@ Testing

.PHONY: test
test: generate ## Run unit, SSR and accessibility suites. Scope with FILTER=button.
	$(PNPM) exec vitest run $(FILTER)

.PHONY: test-watch
test-watch: generate ## Run tests in watch mode.
	$(PNPM) exec vitest $(FILTER)

.PHONY: test-react18
test-react18: generate ## Run the suites with the whole workspace resolved against React 18.
	REACT_MAJOR=18 $(PNPM) install --no-lockfile --force
	@echo "react $$($(NODE) -p 'require("react/package.json").version')"
	@REACT_MAJOR=18 $(PNPM) exec vitest run $(FILTER); status=$$?; \
	echo "restoring the locked dependency graph"; \
	$(PNPM) install --force $(if $(CI),--frozen-lockfile,) >/dev/null || exit 1; \
	touch "$(INSTALL_STAMP)"; \
	exit $$status

.PHONY: test-consumers
test-consumers: pack ## Install the packed library into each fixture app and build it.
	$(call for-each-fixture,PNPM="$(PNPM)" $(NODE) "$(CURDIR)/tools/fixture-check.ts")

.PHONY: test-e2e
test-e2e: build playwright-install ## Run the browser suites in Chromium. Scope with FILTER=chromium.
	JP_E2E=1 $(PNPM) exec vitest run --project e2e $(FILTER)

##@ Release checks

.PHONY: pack
pack: build ## Pack publishable tarballs into dist/.
	rm -rf dist && mkdir -p dist
	cd packages/styles && $(PNPM) pack --pack-destination "$(CURDIR)/dist"
	cd packages/mcp && $(PNPM) pack --pack-destination "$(CURDIR)/dist"
	cd packages/cli && $(PNPM) pack --pack-destination "$(CURDIR)/dist"

.PHONY: pack-check
pack-check: pack ## Validate package exports, types, contents and size budgets.
	$(NODE) tools/pack-check.ts
	$(PNPM) exec publint dist/tx0tx-styles-[0-9]*.tgz
	$(PNPM) exec publint dist/tx0tx-styles-mcp-*.tgz
	$(PNPM) exec publint dist/tx0tx-styles-cli-*.tgz
	$(PNPM) exec attw dist/tx0tx-styles-[0-9]*.tgz --profile esm-only --exclude-entrypoints $(ATTW_NON_JS_ENTRYPOINTS)

.PHONY: renovate-validate
renovate-validate: $(INSTALL_STAMP) ## Validate renovate.json5.
	$(PNPM) dlx --package "renovate@$(RENOVATE_VERSION)" renovate-config-validator --strict renovate.json5

.PHONY: release-dry-run
release-dry-run: pack ## Show what would be published, without publishing.
	$(PNPM) --filter "$(STYLES)" --filter "$(MCP)" --filter "$(CLI)" publish --dry-run --no-git-checks

.PHONY: publish
publish: test pack-check publish-dist ## Test, pack and publish the packages to GitHub Packages (CI only).

.PHONY: publish-dist
publish-dist: ## Publish the tarballs already in dist/ as they are, so attested bytes are the published bytes (CI only).
	@[ -n "$(CI)" ] || { echo "publish runs from CI only"; exit 1; }
	@ls dist/tx0tx-styles-*.tgz >/dev/null 2>&1 || { echo "no tarballs in dist/; run make pack first"; exit 1; }
	for tarball in dist/tx0tx-styles-*.tgz; do \
		spec=$$(tar -xOzf "$$tarball" package/package.json | jq -r '.name + "@" + .version'); \
		if npm view "$$spec" version >/dev/null 2>&1; then echo "$$spec is already published; skipping"; continue; fi; \
		$(PNPM) publish "$$tarball" --no-git-checks; \
	done

##@ Tools

# renovate: datasource=npm depName=renovate
RENOVATE_VERSION ?= 45.4.0

# Playwright's Chromium lives beside the other pinned tools, so CI caches it with bin/.
export PLAYWRIGHT_BROWSERS_PATH := $(LOCALBIN)/ms-playwright

.PHONY: playwright-install
playwright-install: $(INSTALL_STAMP) ## Install the Chromium that Playwright drives (and its system libraries in CI).
	$(PNPM) exec playwright install $(if $(CI),--with-deps,) chromium

$(LOCALBIN):
	mkdir -p "$@"

# Downloads the official Node build and checks it against nodejs.org's SHASUMS256.txt.
$(NODE): | $(LOCALBIN)
	@echo "installing Node $(NODE_VERSION) ($(NODE_OS)-$(NODE_ARCH))"
	@tmp="$$(mktemp -d "$(LOCALBIN)/node-download.XXXXXX")" && \
	trap 'rm -rf "$$tmp"' EXIT && \
	base="https://nodejs.org/dist/v$(NODE_VERSION)" && \
	curl -fsSL --max-time 300 -o "$$tmp/$(NODE_DIST).tar.gz" "$$base/$(NODE_DIST).tar.gz" && \
	curl -fsSL --max-time 60 -o "$$tmp/SHASUMS256.txt" "$$base/SHASUMS256.txt" && \
	( cd "$$tmp" && grep " $(NODE_DIST).tar.gz$$" SHASUMS256.txt | shasum -a 256 -c - >/dev/null ) && \
	tar -xzf "$$tmp/$(NODE_DIST).tar.gz" -C "$(LOCALBIN)" && \
	[ -x "$@" ] || { echo "Node $(NODE_VERSION) install failed"; exit 1; }

$(PNPM): | $(NODE)
	$(call npm-install-tool,$(PNPM),pnpm,$(PNPM_VERSION),pnpm)

$(TRUNK): | $(NODE)
	$(call npm-install-tool,$(TRUNK),@trunkio/launcher,$(TRUNK_LAUNCHER_VERSION),trunk)

$(CLAUDE_BIN): | $(NODE)
	$(call npm-install-tool,$(CLAUDE_BIN),@anthropic-ai/claude-code,$(CLAUDE_CODE_VERSION),claude)

.PHONY: tools
tools: $(NODE) $(PNPM) $(TRUNK) $(CLAUDE_BIN) ## Install all pinned tools (Node, pnpm, Trunk, Claude Code) into LOCALBIN.
