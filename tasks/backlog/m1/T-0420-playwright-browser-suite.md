---
id: T-0420
title: Run browser suites against a pinned Playwright Chromium
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: []
awaits: []
lanes: []
touches: [package.json, pnpm-lock.yaml, Makefile, vitest.config.ts, tools/e2e, .github/workflows/ci.yml]
reuses: []
profile: ""
relates_to: [T-0200]
derived_from: "Brand-asset plan item (decomposed parent T-0052, removed after its split into T-0420 to T-0427): rasterise with Playwright, a plan-approved dependency; T-0200's visual regression uses the same `@playwright/test` pin"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
A developer or CI job can run tests and tools that drive a real Chromium with one make target, using a browser installed beside the other pinned tools.

## Out of scope
- Rendering brand assets: T-0423.
- Screenshot comparison of the gallery: T-0200 to T-0202. They run Playwright Test inside the pinned `mcr.microsoft.com/playwright` Docker image for pixel-identical baselines; this task is the local, Docker-free Chromium for tools. T-0200 depends on this task and uses the `@playwright/test` pin added here; it does not add the dependency again.
- Firefox and WebKit: not installed.

## Acceptance criteria
- AC1. Given no `bin/ms-playwright/` directory, when `make playwright-install` runs, then it exits 0 and `bin/ms-playwright/` contains at least one directory whose name starts with `chromium`; when it runs a second time, it exits 0 and its output contains no line with `Downloading`.
- AC2. Given the browser is installed, when `make test-e2e` runs, then vitest runs only the `e2e` project and `tools/e2e/chromium.e2e.test.ts` passes: it renders a 10×10 red SVG in Chromium and the screenshot's PNG header reports width 10 and height 10.
- AC3. Given `JP_E2E` is unset, when `./bin/pnpm-12.23.0 exec vitest list` runs (what `make test` runs), then no listed test belongs to a project named `e2e` and no `*.e2e.test.ts` file is listed. Positive control: `JP_E2E=1 ./bin/pnpm-12.23.0 exec vitest list --project e2e` lists `tools/e2e/chromium.e2e.test.ts`.
- AC4. Given `.github/workflows/ci.yml` and the Makefile, when read, then the `check` job's `matrix.target` list includes `test-e2e` and the Makefile's `ci:` prerequisites include `test-e2e`, so CI and local run the same target.

## Cases not decided here
- Chromium missing when `test-e2e` runs: cannot happen, `playwright-install` is a prerequisite.
- Running `make test-e2e` inside Claude Code's sandbox: the browser launch may be blocked; executors run it unsandboxed (lessons: installs and browsers need a permission-gated run). When the unsandboxed run is refused, the builder reports AC1 and AC2 as not run and stops after AC3 and AC4.

## Tests to write first
- AC1 — command check recorded in the report: `rm -rf bin/ms-playwright && make playwright-install && ls bin/ms-playwright | grep -c '^chromium'` prints a number of at least 1, then `make playwright-install 2>&1 | grep -c Downloading` prints `0` — fails before: there is no `playwright-install` target.
- AC2 — "renders an SVG to a PNG of the same size" — `tools/e2e/chromium.e2e.test.ts` (new vitest project `e2e`, run by `make test-e2e`) — asserts `png.readUInt32BE(16)` is `10` and `png.readUInt32BE(20)` is `10` — fails before: `@playwright/test` is not installed, so the import fails.
- AC3 — command check recorded in the report: `./bin/pnpm-12.23.0 exec vitest list | grep -c 'e2e'` prints `0`, and `JP_E2E=1 ./bin/pnpm-12.23.0 exec vitest list --project e2e` prints a line containing `chromium.e2e.test.ts` — the second half fails before: no project named `e2e` exists. The first half is a regression guard (it holds before and must still hold after).
- AC4 — command check recorded in the report: `grep -n 'test-e2e' .github/workflows/ci.yml` prints the matrix line and `grep -n '^ci:.*test-e2e' Makefile` prints the `ci:` line — fails before: neither file mentions `test-e2e`.

## Provides
- Root devDependency `@playwright/test` `1.65.1` (exact pin, the version T-0200 uses for its Docker image tag), giving tools `import { chromium } from "@playwright/test"`.
- Makefile: `export PLAYWRIGHT_BROWSERS_PATH := $(LOCALBIN)/ms-playwright`; target `playwright-install` (Chromium, plus `--with-deps` when `CI` is set); target `test-e2e: build playwright-install` running `JP_E2E=1 $(PNPM) exec vitest run --project e2e $(FILTER)`; `ci` includes `test-e2e`.
- Vitest project `e2e` in the root vitest config (environment `node`, include `tools/e2e/**/*.e2e.test.ts`, `testTimeout` and `hookTimeout` `60_000`), defined only when `process.env.JP_E2E === "1"`.
- Convention: browser tests live in `tools/e2e/` and are named `*.e2e.test.ts`.

## Relies on
None.

## Contract
None: build tooling only. New dev dependency `@playwright/test`: Playwright is a plan-approved dependency (the brand-asset and visual-regression plan items name it); Renovate keeps it current.

## Measurement
- Benchmark: `make test-e2e` wall time for the smoke test under 30 s on the CI runner, excluding the one-off browser download (provisional: no evidence yet).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the test builds its SVG inline.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: the first browser-tool task; T-0423 to T-0427 follow its `tools/e2e` layout.

## Build notes
1. Read `Makefile` (sections `##@ Testing` and `##@ Tools`, the `ci` target), `vitest.config.ts`, `.github/workflows/ci.yml` (the `check` matrix), `tasks/lessons.md` (installs need an unsandboxed run).
2. Add `"@playwright/test": "1.65.1"` to the root `package.json` `devDependencies`, in sorted position (before `@testing-library/dom`), then `make install` (unsandboxed: it writes the pnpm store and `pnpm-lock.yaml`).
3. Makefile, `##@ Tools` section, right after the `RENOVATE_VERSION ?= 45.4.0` line:
   ```make
   # Playwright's Chromium lives beside the other pinned tools, so CI caches it with bin/.
   export PLAYWRIGHT_BROWSERS_PATH := $(LOCALBIN)/ms-playwright

   .PHONY: playwright-install
   playwright-install: $(INSTALL_STAMP) ## Install the Chromium that Playwright drives (and its system libraries in CI).
   	$(PNPM) exec playwright install $(if $(CI),--with-deps,) chromium
   ```
   `##@ Testing` section, after the `test-consumers` target:
   ```make
   .PHONY: test-e2e
   test-e2e: build playwright-install ## Run the browser suites in Chromium. Scope with FILTER=chromium.
   	JP_E2E=1 $(PNPM) exec vitest run --project e2e $(FILTER)
   ```
   In the Makefile, add ` test-e2e` to the `ci:` prerequisites as the last name, directly before ` ## Run everything CI runs.`; leave every other name on that line as it is (other tasks add and rename names there in no fixed order). GNU make 3.81 supports `export VAR := value`.
4. `vitest.config.ts`: add `const E2E_TIMEOUT_MS = 60_000;` after the imports, and append this element as the last entry of `projects`:
   ```ts
   ...(process.env.JP_E2E === "1"
     ? [
         {
           test: {
             name: "e2e",
             environment: "node" as const,
             include: ["tools/e2e/**/*.e2e.test.ts"],
             testTimeout: E2E_TIMEOUT_MS,
             hookTimeout: E2E_TIMEOUT_MS,
           },
         },
       ]
     : []),
   ```
   `hookTimeout` matters: later e2e files (T-0423) build every asset in a `beforeAll`, which takes longer than vitest's 10 s hook default.
5. `tools/e2e/chromium.e2e.test.ts`:
   ```ts
   import { type Browser, chromium } from "@playwright/test";
   import { afterAll, beforeAll, describe, expect, it } from "vitest";

   const SIZE = 10;
   /** PNG IHDR: width at byte 16, height at byte 20, big-endian. */
   const PNG_WIDTH_OFFSET = 16;
   const PNG_HEIGHT_OFFSET = 20;

   describe("chromium", () => {
     let browser: Browser;

     beforeAll(async () => {
       browser = await chromium.launch();
     });

     afterAll(async () => {
       await browser.close();
     });

     it("renders an SVG to a PNG of the same size", async () => {
       const page = await browser.newPage();
       await page.setContent(
         `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" fill="#ff0000"/></svg>`,
       );
       const png = await page.locator("svg").screenshot({ omitBackground: true });
       expect(png.readUInt32BE(PNG_WIDTH_OFFSET)).toBe(SIZE);
       expect(png.readUInt32BE(PNG_HEIGHT_OFFSET)).toBe(SIZE);
     });
   });
   ```
6. `.github/workflows/ci.yml`: add `, test-e2e` to the `check` job's `matrix.target` list as the last entry, directly before its closing `]`; leave every other entry as it is. No other CI change: the `bin` cache already covers `bin/ms-playwright`, and `--with-deps` installs Chromium's libraries on the runner.
7. Gates: `make typecheck` (`tools/tsconfig.json` includes `tools/e2e`), `make test` (must not run e2e), `make test-e2e` (unsandboxed), `make lint` (unsandboxed; actionlint checks the workflow). Pushing to see CI run needs the owner's go-ahead; without it, AC4 is proven by the greps only and the report says CI was not run.
8. Pitfall: the `bin` cache key is the Makefile hash; a Renovate bump of `@playwright/test` changes only the lockfile, so a cached `bin/` holds the old Chromium and `playwright install` adds the new one beside it. That is correct, not a bug.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit aae85e8, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
