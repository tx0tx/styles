---
id: T-0433
title: Let the gallery apply a theme stylesheet given at start-up
kind: feature
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0118
implements: []
depends_on: [T-0432]
awaits: []
lanes: []
touches: [apps/gallery/vite-plugin-theme.ts, apps/gallery/vite.config.ts, apps/gallery/src/env.d.ts, apps/gallery/src/main.tsx, apps/gallery/src/vite-plugin-theme.test.ts, apps/gallery/test-fixtures/acme-theme.css, apps/gallery/tsconfig.json, Makefile]
reuses: [T-0432]
profile: ""
relates_to: [T-0431, T-0435]
derived_from: "tasks/backlog/m0/T-0118-jp-styles-cli-theme-build-gallery-with-a.md — 'gallery --theme ./theme.css'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A developer can start the gallery with `make gallery THEME=path/to/theme.css` and see every component and page in that theme.

## Out of scope
- Producing the stylesheet: `jp-styles theme build` (T-0431) or `createTheme().css`.
- Outside the repository: T-0435.
- Interplay with the Theme picker's "apply to the whole gallery": the picker's inline variables still win while it is on (decided here; it is an explicit user action).

## Acceptance criteria
- AC1. Given `themePlugin({ cssFile })` where `cssFile` is a temp file containing `.jp-theme-acme {\n  --jp-accent-hue: 30;\n}\n`, when `load("\0virtual:jp-theme")` is called, then it returns exactly `` `import ${JSON.stringify(cssFile)};\nexport const className = "jp-theme-acme";` `` and registers `cssFile` with `addWatchFile`; `resolveId("virtual:jp-theme")` returns `"\0virtual:jp-theme"`.
- AC2. Given `themePlugin({})`, when `load("\0virtual:jp-theme")` is called, then it returns exactly `export const className = undefined;` and calls `addWatchFile` zero times. Positive control: AC1's call, with the same recording context, calls it once.
- AC3. Given a CSS file containing `.card { color: red; }` (no `.jp-theme-<name>` selector), when the module loads, then it throws `Error("<cssFile> has no .jp-theme-<name> class: build it with jp-styles theme build")` (`<cssFile>` is the absolute path; `<name>` is literal). Positive control: AC1's file loads.
- AC4. Given `make gallery THEME=apps/gallery/test-fixtures/acme-theme.css`, when the gallery is opened in light and then in dark (topbar theme toggle), then in both: `document.documentElement.classList` contains `jp-theme-acme`; on `#/components/button` the solid button's background is the hue-30 (orange-red) accent and its corners are visibly rounder than the default (`--jp-radius` `0.75rem`); on `#/components/tabs` the selected tab's indicator and the keyboard focus ring use the same accent; on `#/brand/colour` the accent swatch chip shows the orange-red colour (its hex label comes from the theme editor's hues, not from the stylesheet; decided here). Editing `--jp-accent-hue` in the CSS file and saving updates the page without a restart. Positive control: `make gallery` without `THEME` shows the default accent and `<html>` has no `jp-theme-acme` class.

## Cases not decided here
- Several `.jp-theme-*` classes in one file: the first one is applied, decided here (createTheme output has exactly one).
- A missing file: Vite's error overlay reports it; `make gallery` passes `$(abspath …)` of the given path, so the path in the message is absolute.

## Tests to write first
All in `apps/gallery/src/vite-plugin-theme.test.ts` (vitest `docs`), CSS written with `writeFileSync` into `mkdtempSync(join(tmpdir(), "jp-theme-css-"))`. Hooks are called through `const hooks = plugin as unknown as { resolveId(id: string): string | undefined; load(this: { addWatchFile(file: string): void }, id: string): string | undefined };` with `const context = { addWatchFile: vi.fn() };` and `hooks.load.call(context, "\0virtual:jp-theme")`. Each fails before because `../vite-plugin-theme.ts` does not exist.
- AC1 — "imports the theme stylesheet and exports its class" — asserts the exact `load` string, `context.addWatchFile` toHaveBeenCalledWith `cssFile`, and the `resolveId` result.
- AC2 — "serves no theme by default" — asserts `load` returns `"export const className = undefined;"` and `context.addWatchFile` was called `0` times; positive control: AC1's context was called `1` time.
- AC3 — "rejects a stylesheet without a theme class" — asserts the call throws `` `${cssFile} has no .jp-theme-<name> class: build it with jp-styles theme build` ``.
- AC4 — browser check, recorded in the report (routes, elements and what was seen in light and in dark).

## Provides
- `apps/gallery/vite-plugin-theme.ts`: `export function themePlugin(options: { cssFile?: string }): Plugin` (name `jp-theme`, module `virtual:jp-theme` exporting `className: string | undefined`).
- Environment variable `JP_GALLERY_THEME` (path), read by the gallery's Vite config; unset or empty means no theme. The gallery entry adds the class to `<html>`; `make gallery THEME=<path>`.
- Fixture `apps/gallery/test-fixtures/acme-theme.css` (from `createTheme({ name: "acme", hues: { accent: { hue: 30 } }, radius: "0.75rem" }).css`).

## Relies on
- T-0432 — `brandPlugin` in `apps/gallery/vite-plugin-brand.ts` (the pattern to copy), the `JP_GALLERY_BRAND` start-up convention and `server.fs.allow` list in the gallery's Vite config, the `apps/gallery/test-fixtures` directory, and the `gallery` make recipe `JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" $(call pnpm-run,$(GALLERY),dev)`.

## Contract
None for published packages. Gallery start-up contract: `JP_GALLERY_THEME`, `make gallery THEME=…` (used by T-0435).

## Measurement
- Benchmark: None: start-up wiring.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`apps/gallery/test-fixtures/acme-theme.css`, written once by: `bin/node-v26.13.1-*/bin/node --input-type=module -e 'import { writeFileSync } from "node:fs"; import { createTheme } from "./packages/styles/src/theme/create-theme.ts"; writeFileSync("apps/gallery/test-fixtures/acme-theme.css", createTheme({ name: "acme", hues: { accent: { hue: 30 } }, radius: "0.75rem" }).css);'` run from the repo root. It is test data, committed, not a `*.generated.*` file.

## Readiness
All Definition of Ready items hold. Exemplar: T-0432 (`vite-plugin-brand.ts` and its test).

## Build notes
1. Read `apps/gallery/vite-plugin-brand.ts` (T-0432, the pattern to copy), `apps/gallery/vite.config.ts`, `apps/gallery/src/main.tsx` (import order: fonts, the library stylesheet, `gallery.css`).
2. `vite-plugin-theme.ts`: constants `VIRTUAL_ID = "virtual:jp-theme"`, `RESOLVED_ID = `\0${VIRTUAL_ID}``, `THEME_CLASS = /\.(jp-theme-[a-z0-9-]+)/`. `export function themePlugin(options: { cssFile?: string }): Plugin` returns `{ name: "jp-theme", resolveId(id) { return id === VIRTUAL_ID ? RESOLVED_ID : undefined; }, load(id) { ... } }` where `load`: return `undefined` for other ids; with no `cssFile`, return `"export const className = undefined;"`; otherwise `this.addWatchFile(cssFile);` `const match = THEME_CLASS.exec(readFileSync(cssFile, "utf8"));` `if (!match?.[1]) throw new Error(`${cssFile} has no .jp-theme-<name> class: build it with jp-styles theme build`);` and return `` `import ${JSON.stringify(cssFile)};\nexport const className = ${JSON.stringify(match[1])};` ``.
3. `vite.config.ts`: `const themeFile = process.env.JP_GALLERY_THEME ? resolve(process.env.JP_GALLERY_THEME) : undefined;` add `themePlugin(themeFile ? { cssFile: themeFile } : {})` to `plugins` after `brandPlugin(...)`; `server.fs.allow` becomes `[repoRoot, dirname(brandModule), ...(themeFile ? [dirname(themeFile)] : [])]`.
4. `main.tsx`: add `import { className as themeClass } from "virtual:jp-theme";` among the named imports (Biome keeps the four side-effect stylesheet imports first and sorts named imports after them, so it always follows `gallery.css`), and before `createRoot`: `if (themeClass) document.documentElement.classList.add(themeClass);`. Order does not decide the cascade anyway: `createTheme` CSS is unlayered and the library's tokens are in `jp.*` layers, so the theme wins wherever it sits.
5. `env.d.ts`: `declare module "virtual:jp-theme" { export const className: string | undefined; }`. `tsconfig.json` `include`: add `"vite-plugin-theme.ts"`.
6. Makefile `gallery`: the help text becomes `## Serve the gallery and brand book. BRAND=path/to/brand.tsx previews another brand (default export); THEME=path/to/theme.css applies a theme stylesheet.` and the recipe becomes `JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" JP_GALLERY_THEME="$(if $(THEME),$(abspath $(THEME)),)" $(call pnpm-run,$(GALLERY),dev)`.
7. Fixture: run the command in Fixtures from the repository root once and commit the file it writes; `head -1 apps/gallery/test-fixtures/acme-theme.css` prints `.jp-theme-acme,`.
8. Gates: `make typecheck`, `make test`, `make gallery-build`, `make lint` (unsandboxed).
9. Browser check as AC4: `make gallery THEME=apps/gallery/test-fixtures/acme-theme.css`, light then dark, on `#/components/button`, `#/components/tabs`, `#/brand/colour`; then without `THEME` for the positive control.
