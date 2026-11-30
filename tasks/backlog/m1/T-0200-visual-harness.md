---
id: T-0200
title: Screenshot one gallery component in a pinned Playwright container
kind: feature
state: cancelled
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: [T-0010, T-0420]
awaits: []
lanes: []
touches: [Makefile, renovate.json5, tools/visual]
reuses: [T-0420]
profile: ""
relates_to: [T-0265, T-0351]
derived_from: "E-002: a make target compares gallery screenshots in light, dark and forced colours"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0010, T-0420]
---

## Outcome
A developer runs `make test-visual` and gets a pixel comparison of the Button gallery page in light, dark and forced colours that is identical on a Mac and on CI.

## Out of scope
- Every other component: T-0201 (it generalises this spec from the manifest).
- The CI job and adding the target to `make ci`: T-0202.
- Firefox and WebKit: forced-colours emulation is Chromium-only and one engine keeps the baseline
  set small.
- Right-to-left screenshots: not planned; right-to-left is reviewed by hand in T-0265, using the
  direction switch from T-0261.
- Adding `@playwright/test`: T-0420 adds the one pin both tasks use.
- Screenshots of the docs, brand-book and theme-picker pages: component examples are what themes
  restyle (E-002).

## Acceptance criteria
- AC1. Given the committed baselines `tools/visual/__screenshots__/{light,dark,forced-colors}/button.png`
  and an unchanged tree, when `make test-visual` runs, then the three `button` tests pass and the run
  exits 0.
- AC2. Given `button.css`'s radius fallback changed locally from `var(--jp-radius-button)` to `0` (line 19, `border-radius: var(--jp-button-radius, var(--jp-radius-button));`), when
  `make test-visual` runs, then all three `button` tests fail and
  `test-results/visual/` contains a `*-diff.png` for each. (Revert afterwards.)
- AC3. Given the `forced-colors` project, when the page is loaded, then
  `matchMedia("(forced-colors: active)").matches` is `true`; in the `light` and `dark` projects it is
  `false`, and `matchMedia("(prefers-color-scheme: dark)").matches` is `true` only in `dark`.
- AC4. Given any project, when the page evaluates `new Date().toISOString()`, then it returns
  `2026-01-15T12:00:00.000Z`.
- AC5. Given the container runs with `--network none`, when the page evaluates
  `fetch("https://example.com/").then(() => "reached", () => "blocked")`, then it returns `"blocked"`.
  Positive control: the same evaluation of `fetch("/index.html")` (served by the route handler)
  returns `"reached"`.

## Cases not decided here
- A component that is missing from the manifest, a removed component's orphaned baseline, and
  examples that never finish rendering — decided by T-0201.
- A Playwright upgrade that changes Chromium's rendering — decided here by policy (Renovate never
  automerges `@playwright/test`; the upgrade PR runs `make test-visual-update`), see Build notes 7.

## Tests to write first
All in `tools/visual/gallery.spec.ts`, run by the new target `make test-visual` (Playwright, not
vitest).
- AC3 — `emulates the project's colour scheme and forced colours` — after `page.goto("index.html")`,
  `expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(testInfo.project.name === "forced-colors")`
  and `expect(await page.evaluate(() => matchMedia("(prefers-color-scheme: dark)").matches)).toBe(testInfo.project.name === "dark")`
  — fails first because `make test-visual` and the config do not exist, then in `forced-colors`
  until that project sets `forcedColors: "active"`.
- AC4 — `freezes the page clock` —
  `expect(await page.evaluate(() => new Date().toISOString())).toBe("2026-01-15T12:00:00.000Z")` —
  fails until `beforeEach` calls `page.clock.setFixedTime(FIXED_TIME)` before navigation.
- AC5 — `serves the gallery from disk and reaches nothing else` — after `page.goto("index.html")`,
  `expect(await page.evaluate(() => fetch("https://example.com/").then(() => "reached", () => "blocked"))).toBe("blocked")`
  and the same evaluation of `fetch("/index.html")` `.toBe("reached")` — fails until `serveGallery`
  fulfils `http://gallery.local/**` from `apps/gallery/dist` (without it `page.goto` itself fails).
- AC1 — `button` — `await expect(section).toHaveScreenshot("button.png")` inside `capture` — fails
  first because `tools/visual/__screenshots__/light/button.png` (and the dark and forced-colors twins)
  does not exist; passes after `make test-visual-update FILTER=button`.
- AC2 — mutation run of the AC1 test (not a new test): with the radius set to `0`,
  `make test-visual FILTER=button` exits non-zero, its output reports `3 failed`, and
  `find test-results/visual -name '*-diff.png' | wc -l` prints `3`; record that output in the report,
  then revert `button.css` and confirm `make test-visual FILTER=button` passes again.

## Provides
- Make targets: `test-visual` (compare; `FILTER=<text>` maps to `--grep`) and `test-visual-update`
  (rewrite changed baselines, `--update-snapshots=changed`), both depending on `gallery-build`.
- Make variables: `DOCKER ?= docker`; `PLAYWRIGHT_VERSION` read from root `package.json`
  `devDependencies["@playwright/test"]`; `PLAYWRIGHT_IMAGE = mcr.microsoft.com/playwright:v$(PLAYWRIGHT_VERSION)-noble`.
- `tools/visual/playwright.config.ts` with projects named exactly `light`, `dark`, `forced-colors`.
- `tools/visual/serve.ts`: `export const GALLERY_ORIGIN = "http://gallery.local"` and
  `export async function serveGallery(context: BrowserContext): Promise<void>`.
- `tools/visual/screenshot.css`: hides gallery chrome during captures.
- `tools/visual/gallery.spec.ts` with the constant `FIXED_TIME = new Date("2026-01-15T12:00:00Z")`,
  the module-level `const MANIFEST: Manifest` (parsed `packages/styles/manifest.generated.json`) and
  `export async function capture(page: Page, slug: string): Promise<void>`, which T-0201 calls for
  every component.
- Baselines at `tools/visual/__screenshots__/<project>/<slug>.png`.
- Guarantee: repeated runs on one machine produce identical pixels (AC1), with no network access from
  the page (AC5). Every machine runs the same `linux/amd64` image, so CI renders the same pixels; the
  cross-machine proof is T-0202's AC1.

## Relies on
- T-0010 — the default look (warm ink theme, released 0.2.0) the baselines record; done.
- T-0420 — the root devDependency `@playwright/test` `1.65.1` (its Provides), from which
  `PLAYWRIGHT_VERSION` and the image tag are derived. T-0420's
  `export PLAYWRIGHT_BROWSERS_PATH := $(LOCALBIN)/ms-playwright` is not passed into the container;
  the image carries its own browsers.
- The gallery's existing DOM (not a task): component pages at `#/components/<slug>`, the examples
  section `section[aria-labelledby="examples"]` with one `.g-example` per example, chrome in
  `.g-sidebar` and `.g-topbar` (`apps/gallery/src/app.tsx`, `pages/component-page.tsx`, `ui.tsx`).

## Contract
None: dev tooling only; nothing published changes. No new dependency: `@playwright/test` 1.65.1
comes from T-0420.

## Measurement
- Runtime: provisional, no evidence yet: about one minute for three captures including the image
  pull; T-0201 measures the full run.
- Size: three PNGs, a few hundred kB.
- Eval gate: None: not a retrieval change.

## Telemetry
None: a UI library emits none; Playwright's HTML report is the diagnostic output.

## Fixtures
The built gallery (`make gallery-build` → `apps/gallery/dist`) and
`packages/styles/manifest.generated.json` (example counts). Both exist; nothing new.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flight 2026-11-29 against the tree after wave 1 (aae85e8):
- Docker is available on the owner's machine: client 29.2.1, Docker Desktop daemon running
  (`linux/arm64`), reachable only from an unsandboxed run (sandboxed, the socket gives "permission
  denied"). `docker manifest inspect mcr.microsoft.com/playwright:v1.65.1-noble` lists `linux/amd64`
  and `linux/arm64`. Whether Rosetta emulation is switched on in Docker Desktop was not checked.
- `@playwright/test` is `1.65.1` in root `devDependencies`; `PLAYWRIGHT_BROWSERS_PATH` is exported by
  the Makefile's Tools section (T-0420).
- The DOM it relies on exists: `Section` renders `<section className="g-section" aria-labelledby={id}>`
  and the component page passes `id="examples"`; `.g-example`, `.g-sidebar`, `.g-topbar`, `.g-skip`
  are in `app.tsx`/`component-page.tsx`; `button.css` line 19 is the quoted `border-radius` line.
- The config, `serve.ts` and spec written from Build notes 3–5 typecheck against
  `tsconfig.base.json` with Node types (tsc 7.0.2).
- `test-results/` and `playwright-report/` are already in `.gitignore`.

## Build notes
Decisions already made (do not revisit): Chromium only; the official image
`mcr.microsoft.com/playwright:v1.65.1-noble` (tag exists, checked 2026-11-29) forced to
`--platform linux/amd64` on every machine so Apple Silicon renders CI's pixels; the image tag is
derived from the npm pin so there is one version to bump (ADR-0005 C2); the gallery is served by
Playwright route interception from `apps/gallery/dist`, so the container needs no server, no Vite
binary and no network; baselines are plain PNGs committed to git.

1. Read `Makefile` (sections, `gallery-build`, the `pnpm-run` macro), `apps/gallery/vite.config.ts`
   (`base: "./"`), `apps/gallery/src/router.ts` (hash routes), `apps/gallery/src/pages/component-page.tsx`
   (examples section) and `renovate.json5`.
2. Do not add a dependency: T-0420 already pinned `@playwright/test`. Confirm that
   `jq -r '.devDependencies["@playwright/test"]' package.json` prints `1.65.1`, and that
   `docker info` succeeds (unsandboxed). When Docker is not installed or its daemon is not running,
   stop here and report AC1 to AC5 as not run because Docker is unavailable; the owner installs Docker
   Desktop.
3. `tools/visual/playwright.config.ts` (`import { join } from "node:path";` and
   `import { defineConfig } from "@playwright/test";`):
   `testDir: "."`, `testMatch: "*.spec.ts"`, `snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}"`,
   `outputDir: "../../test-results/visual"`, `reporter: [["list"], ["html", { outputFolder: "../../playwright-report", open: "never" }]]`,
   `fullyParallel: true`, `workers: 2`, `retries: 0`, `forbidOnly: !!process.env.CI`,
   `updateSnapshots: process.env.CI ? "none" : "missing"`,
   `use: { baseURL: "http://gallery.local/", viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: "en-US", timezoneId: "UTC", reducedMotion: "reduce", browserName: "chromium" }`,
   `expect: { toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css", maxDiffPixels: 0, threshold: 0.2, stylePath: join(import.meta.dirname, "screenshot.css") } }`,
   `projects: [{ name: "light", use: { colorScheme: "light" } }, { name: "dark", use: { colorScheme: "dark" } }, { name: "forced-colors", use: { colorScheme: "light", forcedColors: "active" } }]`.
   Name constants for the numbers (`VIEWPORT`, `WORKERS`).
4. `tools/visual/serve.ts`: `serveGallery(context)` calls
   `context.route(\`${GALLERY_ORIGIN}/**\`, handler)`; the handler maps the URL pathname
   (`decodeURIComponent`, `/` → `/index.html`) to `join(GALLERY_DIST, pathname)`, refuses any path
   that does not start with `GALLERY_DIST + sep` (status 403), returns status 404 when
   `statSync(file, { throwIfNoEntry: false })?.isFile()` is not true, else `route.fulfill({ path: file })`
   (Playwright sets the content type from the extension). `GALLERY_DIST = join(import.meta.dirname, "../../apps/gallery/dist")`.
5. `tools/visual/gallery.spec.ts`: `test.beforeEach(async ({ context, page }) => { await serveGallery(context); await page.clock.setFixedTime(FIXED_TIME); });`.
   Load the manifest once at module level:
   `const MANIFEST = JSON.parse(readFileSync(join(import.meta.dirname, "../../packages/styles/manifest.generated.json"), "utf8")) as Manifest;`
   with `import type { Manifest } from "../../packages/styles/src/internal/define.ts";`.
   `export async function capture(page: Page, slug: string): Promise<void>`:
   `const component = MANIFEST.components.find((entry) => entry.slug === slug);`
   `if (!component) throw new Error(\`${slug}: not in the manifest\`);`
   `await page.goto(\`index.html#/components/${slug}\`);`
   `const section = page.locator('section[aria-labelledby="examples"]');`
   `await expect(section.locator(".g-example")).toHaveCount(component.examples.length);`
   `await page.evaluate(async () => { await document.fonts.ready; });`
   `await page.evaluate(async () => { await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))); });`
   `await expect(section).toHaveScreenshot(\`${slug}.png\`);`.
   (The evaluations return nothing, so Playwright has no `FontFaceSet` to serialise.) Then the AC3,
   AC4, AC5 tests (AC3 takes `testInfo` as the second argument) and
   `test("button", ({ page }) => capture(page, "button"));`.
   `tools/visual/screenshot.css`, exactly (`!important` is allowed here: it is test-only CSS injected
   by Playwright, never shipped; the ignore comment sits on the line above the declaration, as in
   `packages/styles/src/base/base.css`):
   ```css
   /* Hides the gallery chrome while Playwright takes a screenshot. */
   .g-sidebar,
   .g-topbar,
   .g-skip {
     /* biome-ignore lint/complexity/noImportantStyles: test-only CSS injected by Playwright, never shipped */
     visibility: hidden !important;
   }
   ```
6. Makefile, new `##@ Visual regression` section after Testing (use `=` for the two variables that
   shell out, so they are evaluated only when used):
   ```make
   DOCKER ?= docker
   # The image follows the @playwright/test pin, so Renovate bumps browser and runner together.
   PLAYWRIGHT_VERSION = $(shell $(NODE) -p 'require("./package.json").devDependencies["@playwright/test"]')
   PLAYWRIGHT_IMAGE = mcr.microsoft.com/playwright:v$(PLAYWRIGHT_VERSION)-noble
   # linux/amd64 on every machine, so Apple Silicon renders the same pixels as CI. No network:
   # the gallery is served from disk by route interception.
   VISUAL_RUN = $(DOCKER) run --rm --platform linux/amd64 --network none --ipc=host \
   	--user "$$(id -u):$$(id -g)" -e HOME=/tmp -e CI -v "$(CURDIR):/work" -w /work \
   	"$(PLAYWRIGHT_IMAGE)" node node_modules/@playwright/test/cli.js test \
   	--config tools/visual/playwright.config.ts $(if $(FILTER),--grep "$(FILTER)",)
   ```
   `test-visual: gallery-build ## Compare gallery screenshots in light, dark and forced colours (Docker).`
   → `$(VISUAL_RUN)`; `test-visual-update: gallery-build ## Rewrite changed gallery screenshot baselines.`
   → `$(VISUAL_RUN) --update-snapshots=changed`. Both `.PHONY`. Do not add
   `-e PLAYWRIGHT_BROWSERS_PATH` to `VISUAL_RUN`: the image's browsers live at its own default path.
7. `renovate.json5` packageRules: add
   `{ description: "A Playwright bump changes Chromium's pixels: run make test-visual-update in the PR", matchPackageNames: ["@playwright/test"], automerge: false }`
   after the dev-only automerge rule (later rules win).
8. Run `make test-visual-update FILTER=button` (writes the three baselines), then `make test-visual`
   twice (AC1, and it must pass the second time too), then AC2's mutation and revert.
9. Open the three PNGs: `light/button.png` shows ink buttons on warm paper; `dark/button.png` shows
   them on the warm near-black; `forced-colors/button.png` shows system colours with a visible border
   on every button. Record in the report, per PNG, whether that is what you saw; a button with no
   visible boundary in forced colours is reported, not fixed (T-0265 files forced-colours bugs).
10. Gates: `make typecheck` (tools/tsconfig includes `tools/visual`), `make test` (must not pick up the
    spec: vitest projects list explicit includes), `make lint` (unsandboxed), `make test-visual`.
11. Pitfalls: Docker needs an unsandboxed run (the socket is outside the sandbox); on Apple Silicon,
    Docker Desktop's "Use Rosetta for x86_64/amd64 emulation" must be on, otherwise Chromium under
    QEMU is very slow. Do not name the spec `*.test.ts` (vitest would not run it, but readers would
    expect it to). Never edit a baseline by hand. Commit as
    `test: compare gallery screenshots in a pinned Playwright container`.

## Cancelled
The owner dropped visual regression testing on 2026-11-30 ("dont worry about visual testing"). Local Docker could not hold the pinned Playwright image.
