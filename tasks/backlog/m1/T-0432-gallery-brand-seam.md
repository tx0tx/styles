---
id: T-0432
title: Let the gallery render any brand module given at start-up
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0118
implements: []
depends_on: [T-0351, T-0370]
awaits: []
lanes: []
touches: [apps/gallery/vite-plugin-brand.ts, apps/gallery/vite.config.ts, apps/gallery/src/env.d.ts, apps/gallery/src/default-brand.ts, apps/gallery/src/app.tsx, apps/gallery/src/favicon.ts, apps/gallery/src/vite-plugin-brand.test.ts, apps/gallery/src/app-brand.test.tsx, apps/gallery/test-fixtures/acme-brand.tsx, apps/gallery/tsconfig.json, vitest.config.ts, Makefile]
reuses: []
profile: ""
relates_to: [T-0435]
derived_from: "tasks/backlog/m0/T-0118-jp-styles-cli-theme-build-gallery-with-a.md — 'gallery … --brand ./brand.ts so a consumer views the whole library in … its brand'; the in-repo seam the CLI command (T-0435) drives"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0351]
---

## Outcome
A developer can start the gallery with `make gallery BRAND=path/to/brand.tsx` and see the logo, brand book, favicon and title of that brand instead of JPlimack's.

## Out of scope
- A consumer's theme stylesheet: T-0433.
- Running this outside the repository (`jp-styles gallery`): T-0434, T-0435.
- Brand assets for another brand (`make brand-assets` stays on `jplimack`).
- Browser and screenshot checks: none (the owner stopped browser testing); the injected brand is proven in jsdom (AC4, AC5) and the start-up wiring by the config test (AC3) and `make -n` (AC6). No CSS changes, so light and dark are unaffected.

## Acceptance criteria
- AC1. Given `brandPlugin({ module: "/abs/acme-brand.tsx", exportName: "default" })` from `apps/gallery/vite-plugin-brand.ts`, when its hooks are called, then `resolveId("virtual:jp-brand")` returns `"\0virtual:jp-brand"`, `resolveId("other")` returns `undefined`, and `load("\0virtual:jp-brand")` returns exactly `export { default as default } from "/abs/acme-brand.tsx";` (path through `JSON.stringify`); with `exportName: "jplimack"` it returns `export { jplimack as default } from "/abs/acme-brand.tsx";`.
- AC2. Given `exportName: "not valid"` (or `"1x"`), when `brandPlugin` is called, then it throws `Error('brand export "not valid" is not an identifier')` (with the given name). Positive control: AC1's `"default"` and `"jplimack"` do not throw.
- AC3. Given `apps/gallery/vite.config.ts` imported with `JP_GALLERY_BRAND=""`, when its `jp-brand` plugin's `load` is called, then it returns `export { default as default } from "<repo>/apps/gallery/src/default-brand.ts";` and `server.fs.allow` contains `<repo>/apps/gallery/src`; with `JP_GALLERY_BRAND=<repo>/apps/gallery/test-fixtures/acme-brand.tsx`, it returns `export { default as default } from "<that path>";` and `server.fs.allow` contains `<repo>/apps/gallery/test-fixtures`.
- AC4. Given `virtual:jp-brand` mocked with the Acme fixture and `App` rendered in jsdom, when it renders at `#/`, then the sidebar link named "Acme Styles home" exists, `document.title` is `"Acme Styles"`, and `#main` shows "Tools that fit the job."; at `#/brand/logo`, `#main` holds the images named "Acme Mark, light" and "Acme Primary lockup, dark". Positive control: T-0351's `app.test.tsx`, which uses the default brand through the vitest alias, still finds the `h1` "JPlimack" at `#/`.
- AC5. Given the same mock, when `setFavicon()` runs, then the `link[rel="icon"]` it appends has an `href` whose decoded SVG contains the Acme mark's path `d="M32 14 50 50H14Z"`.
- AC6. Given `make -n gallery BRAND=apps/gallery/test-fixtures/acme-brand.tsx`, when its output is read, then the dev command starts with `JP_GALLERY_BRAND="<absolute path of the fixture>"`; with no `BRAND`, it starts with `JP_GALLERY_BRAND=""`.

## Cases not decided here
- A brand module with no default export (and no `JP_GALLERY_BRAND_EXPORT`): Vite reports the missing export in the browser overlay; decided here, no extra check (T-0435 validates before starting).
- A relative `JP_GALLERY_BRAND`: `vite.config.ts` `resolve()`s it against the Vite process's working directory (`apps/gallery` when started through pnpm); `make gallery` always passes `$(abspath $(BRAND))`, so `BRAND=` is relative to the repository root.
- `JP_GALLERY_BRAND_EXPORT` set while `JP_GALLERY_BRAND` is empty: ignored, the default brand module is served with export `default` (the `brandFile &&` guard in Build notes 4).

## Tests to write first
- AC1 — `serves the brand module as virtual:jp-brand` — `apps/gallery/src/vite-plugin-brand.test.ts` (project `docs`, `make test FILTER=vite-plugin-brand`) — the two `resolveId` results (`toBe("\0virtual:jp-brand")`, `toBeUndefined()`) and the two exact `load` strings (`toBe`) — fails before: `../vite-plugin-brand.ts` does not exist.
- AC2 — `rejects the export name %j` (`it.each(["not valid", "1x"])`, `toThrow(`brand export "${name}" is not an identifier`)`) and its positive control `accepts the export name %j` (`it.each(["default", "jplimack"])`, `not.toThrow()`) — same file — fail before for the same reason.
- AC3 — `reads JP_GALLERY_BRAND when %s` — same file, `it.each` over `""` and the fixture path, `vi.stubEnv` + `vi.resetModules()` + `await import("../vite.config.ts")` — asserts the exact `load` string (`toBe`) and `config.server?.fs?.allow` `toContain` the directory — fails before: no plugin named `jp-brand`, so `plugin?.load(...)` is `undefined`.
- AC4 — `names the sidebar link and the tab after the brand and shows its tagline` and `shows the brand's logos on the logo page` — `apps/gallery/src/app-brand.test.tsx` (project `docs`, `make test FILTER=app-brand`) — `getByRole("link", { name: "Acme Styles home" })`, `expect(document.title).toBe("Acme Styles")`, `findByText("Tools that fit the job.")`, `findByRole("img", { name: "Acme Mark, light" })`, `getByRole("img", { name: "Acme Primary lockup, dark" })` — fail before with `Unable to find an accessible element with the role "link" and name "Acme Styles home"` and `Unable to find role="img" and name "Acme Mark, light"` (the shell and pages use `jplimack`; observed).
- AC5 — `draws the favicon from the brand's mark` — same file — `expect(decodeURIComponent(link?.href ?? "")).toContain('d="M32 14 50 50H14Z"')` — fails before: `favicon.ts` draws JPlimack's mark (observed).
- AC6 — `make -n gallery BRAND=apps/gallery/test-fixtures/acme-brand.tsx | grep JP_GALLERY_BRAND` prints the recipe line with the absolute fixture path, and `make -n gallery | grep JP_GALLERY_BRAND` prints it with `JP_GALLERY_BRAND=""` — fails before: the recipe has no `JP_GALLERY_BRAND` (grep prints nothing). The output goes in the report.

## Provides
- `apps/gallery/vite-plugin-brand.ts`: `export function brandPlugin(options: { module: string; exportName: string }): Plugin` (plugin name `jp-brand`, module id `virtual:jp-brand`).
- `apps/gallery/src/default-brand.ts`: `export { jplimack as default } from "@jplimack/styles/brand";`, the module `virtual:jp-brand` serves when no brand is given (in Vite and, through the `docs` vitest alias `^virtual:jp-brand$`, in tests).
- Environment variables `JP_GALLERY_BRAND` (path) and `JP_GALLERY_BRAND_EXPORT` (default `"default"`), read by the gallery's Vite config; unset or empty means `apps/gallery/src/default-brand.ts`, export `default`. The config's `server.fs.allow` is `[repoRoot, dirname(brandModule)]` (AC3), which later seams extend.
- Module `virtual:jp-brand` (`export default brand: Brand`), declared in the gallery's `env.d.ts`; the gallery's app shell (sidebar logo, document title, brand pages) and favicon take the brand from it.
- `make gallery BRAND=<path>`, recipe `JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" $(call pnpm-run,$(GALLERY),dev)`.
- Fixture `apps/gallery/test-fixtures/acme-brand.tsx` (default export, three logos), in the gallery tsconfig's `include`.

## Relies on
- T-0351 — `apps/gallery/src/favicon.ts` exporting `setFavicon(): void` (it finds `jplimack`'s mark and renders it with `logoSvg` from `apps/gallery/src/logo-svg.ts`), which this task points at the injected brand; `App` renderable in the `docs` vitest project (the `virtual:jp-manifest` alias) and `apps/gallery/src/app.test.tsx`, whose `["/", "JPlimack"]` row is AC4's positive control.
- T-0370 — `apps/gallery/src/app.tsx` with `DOCS_PAGES` and `BRAND_PAGES` moved to `./site-map.ts`, so the module-level constants left around `const brand = jplimack;` are the lazy page constants and `PREVIEW_WIDTHS`; both tasks edit those lines, so this one builds on T-0370's form.

## Contract
None for published packages. Gallery start-up contract: `JP_GALLERY_BRAND`, `JP_GALLERY_BRAND_EXPORT`, `make gallery BRAND=…` (used by T-0433 and T-0435).

## Measurement
- Benchmark: None: start-up wiring. `make gallery-budget` must still pass (330,609 / 350,000 on the pre-flight copy with the default brand).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`apps/gallery/test-fixtures/acme-brand.tsx`, exact contents:
```tsx
import {
  defineBrand,
  jplimack,
  type LogoArtworkProps,
  THEME_PALETTE,
} from "@jplimack/styles/brand";

/** A second brand for previewing the gallery with someone else's identity. Test data only. */

const MARK_SIZE = 64;
const WORDMARK_WIDTH = 120;
const LOCKUP_GAP = 16;
const FONT = '"Inter Tight Variable", "Inter Tight", ui-sans-serif, system-ui, sans-serif';

function AcmeMark({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} {...props}>
      <rect width={MARK_SIZE} height={MARK_SIZE} rx={8} fill={palette.accent} />
      <path d="M32 14 50 50H14Z" fill={palette.onAccent} />
    </svg>
  );
}

function AcmeWordmark({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${WORDMARK_WIDTH} ${MARK_SIZE}`} {...props}>
      <text x={0} y={45} fill={palette.ink} fontFamily={FONT} fontSize={40} fontWeight={700}>
        Acme
      </text>
    </svg>
  );
}

function AcmeLockup({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  const width = MARK_SIZE + LOCKUP_GAP + WORDMARK_WIDTH;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${MARK_SIZE}`} {...props}>
      <AcmeMark palette={palette} width={MARK_SIZE} height={MARK_SIZE} />
      <AcmeWordmark
        palette={palette}
        x={MARK_SIZE + LOCKUP_GAP}
        width={WORDMARK_WIDTH}
        height={MARK_SIZE}
      />
    </svg>
  );
}

export default defineBrand({
  ...jplimack,
  name: "Acme",
  tagline: "Tools that fit the job.",
  placeholder: false,
  logos: [
    {
      variant: "primary",
      label: "Primary lockup",
      usage: "The default, wherever there is room.",
      minWidth: 120,
      Artwork: AcmeLockup,
    },
    {
      variant: "mark",
      label: "Mark",
      usage: "Favicons, app icons and small spaces.",
      minWidth: 24,
      Artwork: AcmeMark,
    },
    {
      variant: "wordmark",
      label: "Wordmark",
      usage: "Where the mark already appears nearby.",
      minWidth: 80,
      Artwork: AcmeWordmark,
    },
  ],
});
```
`AcmeLockup` nests `<AcmeMark>` and `<AcmeWordmark>` as components, not `<svg>` JSX, so `noSvgWithoutTitle` sees only the three root `svg`s, each of which carries the suppression.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `apps/gallery/vite-plugin-manifest.ts` (virtual module plugin); this is the first gallery start-up seam, and T-0433 copies it. Pre-flighted 2026-11-30 on a scratch copy of main with T-0351 applied (plus T-0370, T-0371 and T-0352 applied alongside): every file and edit below was applied verbatim; `make test FILTER=brand` passed (35 tests, including the 2 new files), before states observed; `make typecheck`, `make test` (139 files, 2533 tests), `make gallery-budget` passed; `make -n gallery` printed the AC6 lines. Defects fixed from the earlier draft: T-0351 made `app.tsx` importable in the `docs` vitest project (`app.test.tsx`), so importing `virtual:jp-brand` there broke every app test; this task now adds `default-brand.ts` and a `docs` alias to it, and the vite default uses the same module (AC3's default string changed accordingly); the old pitfall "no test may import `app.tsx`" is reversed (AC4 does, with `vi.mock`). The browser check became the jsdom tests AC4 and AC5 and the `make -n` check AC6; `document.title` is set in `App` (testable) instead of `main.tsx`. New edge: depends on T-0370, because deleting `const brand = jplimack;` conflicts with T-0370's deletion of `DOCS_PAGES` in a parallel merge (observed with `git merge-file`). This task's other `app.tsx` edits (line 1 import, the `@jplimack/styles/brand` import, the sidebar `Logo`, one effect in `App`) merged cleanly with T-0371's. Executor: sonnet.

## Build notes
1. Write the tests first. Create `apps/gallery/test-fixtures/acme-brand.tsx` with exactly the contents in Fixtures. Create `apps/gallery/src/vite-plugin-brand.test.ts` with exactly:
   ```ts
   import { join } from "node:path";
   import { afterEach, describe, expect, it, vi } from "vitest";
   import { brandPlugin } from "../vite-plugin-brand.ts";

   type Hooks = { resolveId(id: string): string | undefined; load(id: string): string | undefined };

   const repo = join(import.meta.dirname, "../../..");
   const fixture = join(repo, "apps/gallery/test-fixtures/acme-brand.tsx");

   afterEach(() => {
     vi.unstubAllEnvs();
   });

   describe("brandPlugin", () => {
     it("serves the brand module as virtual:jp-brand", () => {
       const hooks = brandPlugin({
         module: "/abs/acme-brand.tsx",
         exportName: "default",
       }) as unknown as Hooks;
       expect(hooks.resolveId("virtual:jp-brand")).toBe("\0virtual:jp-brand");
       expect(hooks.resolveId("other")).toBeUndefined();
       expect(hooks.load("\0virtual:jp-brand")).toBe(
         'export { default as default } from "/abs/acme-brand.tsx";',
       );
       const named = brandPlugin({
         module: "/abs/acme-brand.tsx",
         exportName: "jplimack",
       }) as unknown as Hooks;
       expect(named.load("\0virtual:jp-brand")).toBe(
         'export { jplimack as default } from "/abs/acme-brand.tsx";',
       );
     });

     it.each(["not valid", "1x"])("rejects the export name %j", (name) => {
       expect(() => brandPlugin({ module: "/abs/acme-brand.tsx", exportName: name })).toThrow(
         `brand export "${name}" is not an identifier`,
       );
     });

     it.each(["default", "jplimack"])("accepts the export name %j", (name) => {
       expect(() => brandPlugin({ module: "/abs/acme-brand.tsx", exportName: name })).not.toThrow();
     });

     it.each([
       ["unset", "", 'export { default as default } from "<default>";'],
       ["the fixture", fixture, 'export { default as default } from "<fixture>";'],
     ])("reads JP_GALLERY_BRAND when %s", async (_case, value, expected) => {
       vi.stubEnv("JP_GALLERY_BRAND", value);
       vi.resetModules();
       const { default: config } = await import("../vite.config.ts");
       const plugin = (
         config.plugins as unknown as Array<{ name?: string } | Array<{ name?: string }>>
       )
         .flat()
         .find((entry) => entry?.name === "jp-brand") as unknown as Hooks | undefined;
       const defaultModule = join(repo, "apps/gallery/src/default-brand.ts");
       expect(plugin?.load("\0virtual:jp-brand")).toBe(
         expected.replace("<default>", defaultModule).replace("<fixture>", fixture),
       );
       expect(config.server?.fs?.allow).toContain(
         value === "" ? join(repo, "apps/gallery/src") : join(repo, "apps/gallery/test-fixtures"),
       );
     });
   });
   ```
   and `apps/gallery/src/app-brand.test.tsx` with exactly:
   ```tsx
   import { ThemeProvider } from "@jplimack/styles";
   import { render, screen, within } from "@testing-library/react";
   import { afterEach, describe, expect, it, vi } from "vitest";
   import { App } from "./app.tsx";
   import { setFavicon } from "./favicon.ts";
   import { ThemeEditorProvider } from "./theme-state.tsx";

   /** Starts the gallery as `make gallery BRAND=apps/gallery/test-fixtures/acme-brand.tsx` would. */
   vi.mock("virtual:jp-brand", () => import("../test-fixtures/acme-brand.tsx"));

   const FIND_TIMEOUT_MS = 15_000;
   const TEST_TIMEOUT_MS = 20_000;

   function renderAt(route: string): HTMLElement {
     window.location.hash = `#${route}`;
     render(
       <ThemeProvider>
         <ThemeEditorProvider>
           <App />
         </ThemeEditorProvider>
       </ThemeProvider>,
     );
     const main = document.getElementById("main");
     if (!main) throw new Error("missing #main");
     return main;
   }

   afterEach(() => {
     window.location.hash = "";
     for (const link of document.head.querySelectorAll('link[rel="icon"]')) link.remove();
   });

   describe("gallery with an injected brand", () => {
     it(
       "names the sidebar link and the tab after the brand and shows its tagline",
       async () => {
         const main = renderAt("/");
         expect(screen.getByRole("link", { name: "Acme Styles home" })).toBeInTheDocument();
         expect(document.title).toBe("Acme Styles");
         expect(
           await within(main).findByText("Tools that fit the job.", {}, { timeout: FIND_TIMEOUT_MS }),
         ).toBeInTheDocument();
       },
       TEST_TIMEOUT_MS,
     );

     it(
       "shows the brand's logos on the logo page",
       async () => {
         const main = renderAt("/brand/logo");
         expect(
           await within(main).findByRole(
             "img",
             { name: "Acme Mark, light" },
             { timeout: FIND_TIMEOUT_MS },
           ),
         ).toBeInTheDocument();
         expect(
           within(main).getByRole("img", { name: "Acme Primary lockup, dark" }),
         ).toBeInTheDocument();
         expect(within(main).queryByRole("img", { name: /^JPlimack/ })).toBeNull();
       },
       TEST_TIMEOUT_MS,
     );

     it("draws the favicon from the brand's mark", () => {
       setFavicon();
       const link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
       expect(decodeURIComponent(link?.href ?? "")).toContain('d="M32 14 50 50H14Z"');
     });
   });
   ```
   Run `make test FILTER=vite-plugin-brand` and `make test FILTER=app-brand`: both fail as stated in Tests to write first.
2. Create `apps/gallery/vite-plugin-brand.ts` with exactly:
   ```ts
   import type { Plugin } from "vite";

   const VIRTUAL_ID = "virtual:jp-brand";
   const RESOLVED_ID = `\0${VIRTUAL_ID}`;
   const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

   /** Serves one export of a brand module as the default export of `virtual:jp-brand`. */
   export function brandPlugin(options: { module: string; exportName: string }): Plugin {
     const { module, exportName } = options;
     if (!IDENTIFIER.test(exportName)) {
       throw new Error(`brand export "${exportName}" is not an identifier`);
     }
     return {
       name: "jp-brand",
       resolveId(id) {
         return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
       },
       load(id) {
         if (id !== RESOLVED_ID) return undefined;
         return `export { ${exportName} as default } from ${JSON.stringify(module)};`;
       },
     };
   }
   ```
   and `apps/gallery/src/default-brand.ts` with exactly:
   ```ts
   /** The library's own brand as a default export: what `virtual:jp-brand` serves when no brand is given. */
   export { jplimack as default } from "@jplimack/styles/brand";
   ```
3. In `apps/gallery/src/env.d.ts`, append after the existing `virtual:jp-manifest` block (one blank line between):
   ```ts
   declare module "virtual:jp-brand" {
     import type { Brand } from "@jplimack/styles/brand";

     const brand: Brand;
     export default brand;
   }
   ```
4. In `apps/gallery/vite.config.ts`:
   - Replace `import { join } from "node:path";` with `import { dirname, join, resolve } from "node:path";`.
   - Directly before `import { manifestPlugin } from "./vite-plugin-manifest.ts";` insert `import { brandPlugin } from "./vite-plugin-brand.ts";`.
   - Directly after the line `const mcpSrc = join(repoRoot, "packages/mcp/src");` insert:
     ```ts
     // An empty JP_GALLERY_BRAND counts as unset: the gallery shows the library's own brand.
     const brandFile = process.env.JP_GALLERY_BRAND;
     const brandModule = brandFile
       ? resolve(brandFile)
       : join(import.meta.dirname, "src/default-brand.ts");
     const brandExport = (brandFile && process.env.JP_GALLERY_BRAND_EXPORT) || "default";
     ```
   - Replace `plugins: [react(), manifestPlugin(repoRoot)],` with:
     ```ts
       plugins: [
         react(),
         manifestPlugin(repoRoot),
         brandPlugin({ module: brandModule, exportName: brandExport }),
       ],
     ```
   - Replace `server: { fs: { allow: [repoRoot] } },` with `server: { fs: { allow: [repoRoot, dirname(brandModule)] } },`.
5. In `vitest.config.ts`, in the `docs` project's `resolve.alias` array, insert directly after the entry whose `find` is `/^virtual:jp-manifest$/` (before the array's closing `],`):
   ```ts
               {
                 find: /^virtual:jp-brand$/,
                 replacement: join(import.meta.dirname, "apps/gallery/src/default-brand.ts"),
               },
   ```
6. In `apps/gallery/src/app.tsx` (T-0370's form), each edit in place, nothing else:
   - Insert `import brand from "virtual:jp-brand";` as the new first line, directly before `import manifest from "virtual:jp-manifest";`.
   - Delete the line `import { jplimack } from "@jplimack/styles/brand";`.
   - Delete the line `const brand = jplimack;` and the blank line after it.
   - Replace `<Logo height="1.75rem" label={`${brand.name} Styles home`} />` with `<Logo height="1.75rem" brand={brand} label={`${brand.name} Styles home`} />`.
   - Directly after the line `  useApplyPickerTheme();` in `App`, insert:
     ```tsx
       useEffect(() => {
         document.title = `${brand.name} Styles`;
       }, []);
     ```
7. In `apps/gallery/src/favicon.ts`: delete `import { jplimack } from "@jplimack/styles/brand";`, insert `import brand from "virtual:jp-brand";` as the first line, and replace `jplimack.logos.find(` with `brand.logos.find(`.
8. In `apps/gallery/tsconfig.json`, replace the line `"include": ["src", "vite.config.ts", "vite-plugin-manifest.ts"]` with:
   ```json
     "include": [
       "src",
       "test-fixtures",
       "vite.config.ts",
       "vite-plugin-brand.ts",
       "vite-plugin-manifest.ts"
     ]
   ```
9. In the `Makefile`, replace the two lines of the `gallery` target with:
   ```make
   gallery: build ## Serve the gallery and brand book. BRAND=path/to/brand.tsx previews another brand (default export).
   	JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" $(call pnpm-run,$(GALLERY),dev)
   ```
   (the recipe line starts with a tab). An empty `BRAND` yields `JP_GALLERY_BRAND=""`, which `vite.config.ts` treats as unset.
10. Run `make test FILTER=brand` (all pass, including `brand-pages.test.tsx`), `make test FILTER=app` (T-0351's `app.test.tsx` still finds "JPlimack" at `#/`), and the two `make -n gallery` commands of AC6.
11. Gates: `make typecheck`, `make test`, `make gallery-budget` (builds the gallery with the default brand), `make lint` (unsandboxed; when it cannot run, say so in the report). Commit as `feat: let the gallery render any brand module given at start-up`.
12. Pitfall: `main.tsx` is not changed. Brand-book pages from T-0410 to T-0418 read the `brand` prop passed by `app.tsx`, so whichever of them exist follow the injected brand too.

## Evidence
- Built by a Sonnet builder from this specification, commit aa2dbad, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2533 passed. `make test-react18`: 2533 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make gallery-budget`: 330,609 / 350,000 JS. `make generate-check`: pass.
- AC6: `make -n gallery BRAND=apps/gallery/test-fixtures/acme-brand.tsx` passes `JP_GALLERY_BRAND` with the absolute path; without BRAND it is empty.
