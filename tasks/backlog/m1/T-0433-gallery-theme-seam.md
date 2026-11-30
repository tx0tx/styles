---
id: T-0433
title: Let the gallery apply a theme stylesheet given at start-up
kind: feature
state: done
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
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0432]
---

## Outcome
A developer can start the gallery with `make gallery THEME=path/to/theme.css` and see every component and page in that theme.

## Out of scope
- Producing the stylesheet: `jp-styles theme build` (T-0431) or `createTheme().css`.
- Outside the repository: T-0435.
- Interplay with the Theme picker's "apply to the whole gallery": the picker's inline variables still win while it is on (decided here; it is an explicit user action).
- A `THEME` variable on `make gallery-build`: the build reads `JP_GALLERY_THEME` from the environment, which AC4 uses; T-0434 decides the bundled CLI gallery.

## Acceptance criteria
- AC1. Given `themePlugin({ cssFile })` where `cssFile` is a temp file containing `.jp-theme-acme {\n  --jp-accent-hue: 30;\n}\n`, when `load("\0virtual:jp-theme")` is called, then it returns exactly `` `import ${JSON.stringify(cssFile)};\nexport const className = "jp-theme-acme";` `` and calls `addWatchFile` once, with `cssFile`; `resolveId("virtual:jp-theme")` returns `"\0virtual:jp-theme"`.
- AC2. Given `themePlugin({})`, when `load("\0virtual:jp-theme")` is called, then it returns exactly `export const className = undefined;` and calls `addWatchFile` zero times. Positive control: AC1's call, with the same kind of recording context, calls it once.
- AC3. Given a CSS file containing `.card { color: red; }` (no `.jp-theme-<name>` selector), when the module loads, then it throws `Error("<cssFile> has no .jp-theme-<name> class: build it with jp-styles theme build")` (`<cssFile>` is the absolute path; `<name>` is literal). Positive control: AC1's file loads.
- AC4. Given `JP_GALLERY_THEME="$PWD/apps/gallery/test-fixtures/acme-theme.css" make gallery-build` run from the repository root, when the build finishes, then `grep -c 'jp-theme-acme' apps/gallery/dist/assets/index-*.css` prints at least `1` (the stylesheet's rules, `--jp-accent-hue:30;--jp-radius:.75rem`) and `grep -c 'jp-theme-acme' apps/gallery/dist/assets/index-*.js` prints `1` (the class the entry adds to `<html>`). Positive control: after a plain `make gallery-build`, `grep -l 'jp-theme-acme' apps/gallery/dist/assets/*` prints nothing and exits 1.
- AC5. Given the Makefile, when `make -n gallery THEME=apps/gallery/test-fixtures/acme-theme.css` runs, then its last line starts `JP_GALLERY_BRAND="" JP_GALLERY_THEME="<repo root>/apps/gallery/test-fixtures/acme-theme.css"`; and `make -n gallery` prints `JP_GALLERY_BRAND="" JP_GALLERY_THEME=""` (unset means no theme).

## Cases not decided here
- Several `.jp-theme-*` classes in one file: the first one is applied, decided here (createTheme output has exactly one).
- A missing file: Vite's error overlay reports it; `make gallery` passes `$(abspath …)` of the given path, so the path in the message is absolute.

## Tests to write first
- AC1 — `imports the theme stylesheet and exports its class` in `apps/gallery/src/vite-plugin-theme.test.ts` (project `docs`, `make test FILTER=vite-plugin-theme`) — `toBe` the exact `load` string, `context.addWatchFile` `toHaveBeenCalledWith(cssFile)` and `toHaveBeenCalledTimes(1)`, `resolveId` `toBe("\0virtual:jp-theme")`; fails before because `../vite-plugin-theme.ts` does not exist.
- AC2 — `serves no theme by default` in the same file — `toBe("export const className = undefined;")` and `toHaveBeenCalledTimes(0)`; fails before for the same missing module.
- AC3 — `rejects a stylesheet without a theme class` in the same file — `toThrow` the exact message; fails before for the same missing module.
- AC4 — the two `grep -c` commands after the themed build print `≥1` and `1`; before this task `JP_GALLERY_THEME` is ignored and both print `0` (observed: the module does not exist, so no theme is bundled).
- AC5 — the two `make -n gallery` lines; before this task the recipe has no `JP_GALLERY_THEME=` (observed).

## Provides
- `apps/gallery/vite-plugin-theme.ts`: `export function themePlugin(options: { cssFile?: string }): Plugin` (name `jp-theme`, module `virtual:jp-theme` exporting `className: string | undefined`).
- Environment variable `JP_GALLERY_THEME` (path), read by the gallery's Vite config; unset or empty means no theme. The gallery entry adds the class to `<html>`; `make gallery THEME=<path>`.
- Module `virtual:jp-theme` (`export const className: string | undefined`), declared in the gallery's `env.d.ts`.
- Fixture `apps/gallery/test-fixtures/acme-theme.css` (the output of `createTheme({ name: "acme", hues: { accent: { hue: 30 } }, radius: "0.75rem" }).css`).

## Relies on
- T-0432 — `brandPlugin` in `apps/gallery/vite-plugin-brand.ts` and its test `apps/gallery/src/vite-plugin-brand.test.ts` (the pattern to copy), the `JP_GALLERY_BRAND` start-up convention and the config's `server.fs.allow` `[repoRoot, dirname(brandModule)]`, the `apps/gallery/test-fixtures` directory in the gallery tsconfig's `include`, the `virtual:jp-brand` block in `env.d.ts`, and the `gallery` make recipe `JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" $(call pnpm-run,$(GALLERY),dev)`.

## Contract
None for published packages. Gallery start-up contract: `JP_GALLERY_THEME`, `make gallery THEME=…` (used by T-0435).

## Measurement
- Benchmark: None: start-up wiring. `make gallery-budget` is unchanged by it (initial JavaScript identical with and without this task on the pre-flight copy).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`apps/gallery/test-fixtures/acme-theme.css`, content in Build notes 6. It is test data, committed, not a `*.generated.*` file.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: T-0432 (`vite-plugin-brand.ts` and its test). Pre-flighted 2026-11-30 on a scratch copy of main with wave 7 (T-0352, T-0370, T-0371, T-0432) applied, together with T-0353 and T-0361: Build notes 2–7 applied verbatim; `make test FILTER=vite-plugin-theme` (3 tests) passed; `make typecheck`, `make test` (142 files, 2543 tests) and `make gallery-budget` passed; AC4's themed build and plain build and AC5's `make -n` lines were observed; Biome reported nothing on the new and edited files. The fixture content equals what `createTheme` prints (run with `bin/node-v26.13.1-*/bin/node --input-type=module -e` from the repo root). Defects fixed from the earlier draft: the AC4 browser check became the build check AC4 and the `make -n` check AC5; `main.tsx` has six side-effect stylesheet imports, not four (the import goes after `./gallery.css`, where Biome keeps it); the fixture is written out instead of generated. Shared file: `apps/gallery/src/env.d.ts` is also edited by T-0353 (inserts after the `virtual:jp-manifest` block); this task appends after the `virtual:jp-brand` block at the end of the file; `git merge-file` merged both cleanly. Not proven without a browser: the visual result of the class on `<html>` and hot reload on saving the CSS file (Vite's own `addWatchFile` behaviour, whose call AC1 checks). Executor: haiku.

## Build notes
1. Read `apps/gallery/vite-plugin-brand.ts` and `apps/gallery/src/vite-plugin-brand.test.ts` (T-0432, the pattern), `apps/gallery/vite.config.ts`, `apps/gallery/src/main.tsx`, `apps/gallery/src/env.d.ts`, `apps/gallery/tsconfig.json` and the `gallery` target in `Makefile`.
2. Create `apps/gallery/src/vite-plugin-theme.test.ts`:
   ```ts
   import { mkdtempSync, writeFileSync } from "node:fs";
   import { tmpdir } from "node:os";
   import { join } from "node:path";
   import { describe, expect, it, vi } from "vitest";
   import { themePlugin } from "../vite-plugin-theme.ts";

   type Hooks = {
     resolveId(id: string): string | undefined;
     load(this: { addWatchFile(file: string): void }, id: string): string | undefined;
   };

   function cssFileWith(css: string): string {
     const file = join(mkdtempSync(join(tmpdir(), "jp-theme-css-")), "theme.css");
     writeFileSync(file, css);
     return file;
   }

   describe("themePlugin", () => {
     it("imports the theme stylesheet and exports its class", () => {
       const cssFile = cssFileWith(".jp-theme-acme {\n  --jp-accent-hue: 30;\n}\n");
       const hooks = themePlugin({ cssFile }) as unknown as Hooks;
       const context = { addWatchFile: vi.fn() };
       expect(hooks.load.call(context, "\0virtual:jp-theme")).toBe(
         `import ${JSON.stringify(cssFile)};\nexport const className = "jp-theme-acme";`,
       );
       expect(context.addWatchFile).toHaveBeenCalledWith(cssFile);
       expect(context.addWatchFile).toHaveBeenCalledTimes(1);
       expect(hooks.resolveId("virtual:jp-theme")).toBe("\0virtual:jp-theme");
     });

     it("serves no theme by default", () => {
       const hooks = themePlugin({}) as unknown as Hooks;
       const context = { addWatchFile: vi.fn() };
       expect(hooks.load.call(context, "\0virtual:jp-theme")).toBe(
         "export const className = undefined;",
       );
       expect(context.addWatchFile).toHaveBeenCalledTimes(0);
     });

     it("rejects a stylesheet without a theme class", () => {
       const cssFile = cssFileWith(".card { color: red; }");
       const hooks = themePlugin({ cssFile }) as unknown as Hooks;
       const context = { addWatchFile: vi.fn() };
       expect(() => hooks.load.call(context, "\0virtual:jp-theme")).toThrow(
         `${cssFile} has no .jp-theme-<name> class: build it with jp-styles theme build`,
       );
     });
   });
   ```
3. Create `apps/gallery/vite-plugin-theme.ts`:
   ```ts
   import { readFileSync } from "node:fs";
   import type { Plugin } from "vite";

   const VIRTUAL_ID = "virtual:jp-theme";
   const RESOLVED_ID = `\0${VIRTUAL_ID}`;
   const THEME_CLASS = /\.(jp-theme-[a-z0-9-]+)/;

   /** Serves a theme stylesheet and its `.jp-theme-<name>` class as `virtual:jp-theme`. */
   export function themePlugin(options: { cssFile?: string }): Plugin {
     const { cssFile } = options;
     return {
       name: "jp-theme",
       resolveId(id) {
         return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
       },
       load(id) {
         if (id !== RESOLVED_ID) return undefined;
         if (!cssFile) return "export const className = undefined;";
         this.addWatchFile(cssFile);
         const match = THEME_CLASS.exec(readFileSync(cssFile, "utf8"));
         if (!match?.[1])
           throw new Error(
             `${cssFile} has no .jp-theme-<name> class: build it with jp-styles theme build`,
           );
         return `import ${JSON.stringify(cssFile)};\nexport const className = ${JSON.stringify(match[1])};`;
       },
     };
   }
   ```
4. `apps/gallery/vite.config.ts`:
   - After `import { manifestPlugin } from "./vite-plugin-manifest.ts";` add `import { themePlugin } from "./vite-plugin-theme.ts";`.
   - After the `const brandExport = …;` line add:
     ```ts
     // An empty JP_GALLERY_THEME counts as unset: the gallery shows the default theme.
     const themeFile = process.env.JP_GALLERY_THEME ? resolve(process.env.JP_GALLERY_THEME) : undefined;
     ```
   - In `plugins`, after `brandPlugin({ module: brandModule, exportName: brandExport }),` add `themePlugin(themeFile ? { cssFile: themeFile } : {}),`.
   - Replace `server: { fs: { allow: [repoRoot, dirname(brandModule)] } },` with:
     ```ts
     server: {
       fs: { allow: [repoRoot, dirname(brandModule), ...(themeFile ? [dirname(themeFile)] : [])] },
     },
     ```
5. `apps/gallery/src/main.tsx`: directly after `import "./gallery.css";` add `import { className as themeClass } from "virtual:jp-theme";`, and directly before `const root = document.getElementById("root");` add `if (themeClass) document.documentElement.classList.add(themeClass);`. (`createTheme` CSS is unlayered and the library's tokens are in `jp.*` layers, so the theme wins wherever its import sits.)
   `apps/gallery/src/env.d.ts`: append at the end of the file, after the `virtual:jp-brand` block and one blank line:
   ```ts
   declare module "virtual:jp-theme" {
     export const className: string | undefined;
   }
   ```
   `apps/gallery/tsconfig.json` `include`: add `"vite-plugin-theme.ts"` after `"vite-plugin-manifest.ts"`.
6. Create `apps/gallery/test-fixtures/acme-theme.css` with exactly these five lines and a final newline:
   ```css
   .jp-theme-acme,
   .jp-theme-acme :where([data-theme], .light, .dark) {
     --jp-accent-hue: 30;
     --jp-radius: 0.75rem;
   }
   ```
7. Makefile `gallery` target: the help text becomes `## Serve the gallery and brand book. BRAND=path/to/brand.tsx previews another brand (default export); THEME=path/to/theme.css applies a theme stylesheet.` and the recipe line becomes `JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" JP_GALLERY_THEME="$(if $(THEME),$(abspath $(THEME)),)" $(call pnpm-run,$(GALLERY),dev)` (a tab first).
8. Checks: `make test FILTER=vite-plugin-theme`; `JP_GALLERY_THEME="$PWD/apps/gallery/test-fixtures/acme-theme.css" make gallery-build` then the two AC4 `grep -c` commands; `make gallery-build` then `grep -l 'jp-theme-acme' apps/gallery/dist/assets/*` (no output); the two AC5 `make -n gallery` commands. Record each output in the report.
9. Gates: `make fmt`, `make typecheck`, `make test`, `make gallery-budget`, `make lint` (Trunk needs an unsandboxed run).
10. Commit message: `feat: let the gallery apply a theme stylesheet given at start-up`.

## Evidence
- Built by a Haiku builder from this specification, commit 3cb0e5c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2546 passed. `make test-react18`: 2546 passed. `make gallery-budget`: 147,958 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
