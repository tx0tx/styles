---
id: T-0432
title: Let the gallery render any brand module given at start-up
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0118
implements: []
depends_on: [T-0351]
awaits: []
lanes: []
touches: [apps/gallery/vite-plugin-brand.ts, apps/gallery/vite.config.ts, apps/gallery/src/env.d.ts, apps/gallery/src/app.tsx, apps/gallery/src/main.tsx, apps/gallery/src/favicon.ts, apps/gallery/src/vite-plugin-brand.test.ts, apps/gallery/test-fixtures/acme-brand.tsx, apps/gallery/tsconfig.json, Makefile]
reuses: []
profile: ""
relates_to: [T-0435]
derived_from: "tasks/backlog/m0/T-0118-jp-styles-cli-theme-build-gallery-with-a.md — 'gallery … --brand ./brand.ts so a consumer views the whole library in … its brand'; the in-repo seam the CLI command (T-0435) drives"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A developer can start the gallery with `make gallery BRAND=path/to/brand.tsx` and see the logo, brand book, favicon and title of that brand instead of JPlimack's.

## Out of scope
- A consumer's theme stylesheet: T-0433.
- Running this outside the repository (`jp-styles gallery`): T-0434, T-0435.
- Brand assets for another brand (`make brand-assets` stays on `jplimack`).

## Acceptance criteria
- AC1. Given `brandPlugin({ module: "/abs/acme-brand.tsx", exportName: "default" })` from `apps/gallery/vite-plugin-brand.ts`, when its hooks are called, then `resolveId("virtual:jp-brand")` returns `"\0virtual:jp-brand"`, `resolveId("other")` returns `undefined`, and `load("\0virtual:jp-brand")` returns exactly `export { default as default } from "/abs/acme-brand.tsx";` (path through `JSON.stringify`); with `exportName: "jplimack"` it returns `export { jplimack as default } from "/abs/acme-brand.tsx";`.
- AC2. Given `exportName: "not valid"` (or `"1x"`), when `brandPlugin` is called, then it throws `Error('brand export "not valid" is not an identifier')` (with the given name). Positive control: AC1's `"default"` and `"jplimack"` do not throw.
- AC3. Given `apps/gallery/vite.config.ts` imported with `JP_GALLERY_BRAND` unset (or `""`), when its `jp-brand` plugin's `load` is called, then it returns `export { jplimack as default } from "<repo>/packages/styles/src/brand/jplimack.ts";`; with `JP_GALLERY_BRAND=<repo>/apps/gallery/test-fixtures/acme-brand.tsx`, it returns `export { default as default } from "<that path>";` and `server.fs.allow` contains `<repo>/apps/gallery/test-fixtures`.
- AC4. Given `make gallery BRAND=apps/gallery/test-fixtures/acme-brand.tsx`, when the gallery is opened at `http://localhost:5173/` in light and then in dark (topbar theme toggle), then in both: the sidebar brand link (`.g-sidebar__brand`) has the accessible name "Acme Styles home" and shows the triangle mark; `#/` shows "Tools that fit the job." under the hero; `#/brand/logo` shows the Acme lockup, mark and wordmark tiles; the tab title reads "Acme Styles"; the favicon is the Acme mark. In dark the mark's tile follows the dark accent, as JPlimack's does. Positive control: `make gallery` without `BRAND` shows JPlimack in each of those places.

## Cases not decided here
- A brand module with no default export (and no `JP_GALLERY_BRAND_EXPORT`): Vite reports the missing export in the browser overlay; decided here, no extra check (T-0435 validates before starting).
- A relative `JP_GALLERY_BRAND`: `vite.config.ts` `resolve()`s it against the Vite process's working directory (`apps/gallery` when started through pnpm); `make gallery` always passes `$(abspath $(BRAND))`, so `BRAND=` is relative to the repository root.

## Tests to write first
All in `apps/gallery/src/vite-plugin-brand.test.ts` (vitest `docs`). The hooks are plain functions that do not use `this`, so the test calls them through `const hooks = plugin as unknown as { resolveId(id: string): string | undefined; load(id: string): string | undefined };`.
- AC1 — "serves the brand module as virtual:jp-brand" — asserts the two `resolveId` results and the two exact `load` strings — fails before: `../vite-plugin-brand.ts` does not exist.
- AC2 — "rejects an export name that is not an identifier" — `it.each(["not valid", "1x"])` asserts `() => brandPlugin({ module: "/abs/acme-brand.tsx", exportName: name })` throws `` `brand export "${name}" is not an identifier` ``; positive control: `"default"` and `"jplimack"` do not throw — fails before: the module does not exist.
- AC3 — "defaults to the library brand and honours JP_GALLERY_BRAND" — `vi.stubEnv("JP_GALLERY_BRAND", value)`, `vi.resetModules()`, `const { default: config } = await import("../vite.config.ts");`, `const plugin = (config.plugins as unknown as Array<{ name?: string } | Array<{ name?: string }>>).flat().find((entry) => entry?.name === "jp-brand");` then the cast above; asserts the exact `load` strings for `""` and for the fixture path (`const repo = join(import.meta.dirname, "../../..")`), and `config.server?.fs?.allow` contains `join(repo, "apps/gallery/test-fixtures")`; `vi.unstubAllEnvs()` in `afterEach` — fails before: no plugin named `jp-brand`, so `plugin` is `undefined`.
- AC4 — browser check, recorded in the report (route, element and what was seen in light and in dark).

## Provides
- `apps/gallery/vite-plugin-brand.ts`: `export function brandPlugin(options: { module: string; exportName: string }): Plugin` (plugin name `jp-brand`, module id `virtual:jp-brand`).
- Environment variables `JP_GALLERY_BRAND` (path) and `JP_GALLERY_BRAND_EXPORT` (default `"default"`), read by the gallery's Vite config; unset or empty means `packages/styles/src/brand/jplimack.ts`, export `jplimack`. The config's `server.fs.allow` is `[repoRoot, dirname(brandModule)]` (AC3), which later seams extend.
- Module `virtual:jp-brand` (`export default brand: Brand`), declared in the gallery's `env.d.ts`; the gallery's app shell, entry and favicon take the brand from it.
- `make gallery BRAND=<path>`.
- Fixture `apps/gallery/test-fixtures/acme-brand.tsx` (default export, three logos).

## Relies on
- T-0351 — `apps/gallery/src/favicon.ts` exporting `setFavicon(): void` (moved out of `main.tsx`, same body: it finds `jplimack`'s mark and renders it with `logoSvg` from `apps/gallery/src/logo-svg.ts`), which this task points at the injected brand.

## Contract
None for published packages. Gallery start-up contract: `JP_GALLERY_BRAND`, `JP_GALLERY_BRAND_EXPORT`, `make gallery BRAND=…` (used by T-0435).

## Measurement
- Benchmark: None: start-up wiring.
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
All Definition of Ready items hold. Exemplar: `apps/gallery/vite-plugin-manifest.ts` (virtual module plugin); this is the first gallery start-up seam, and T-0433 copies it.

## Build notes
1. Read `apps/gallery/vite.config.ts`, `apps/gallery/vite-plugin-manifest.ts` (virtual module pattern: `VIRTUAL_ID`, `RESOLVED_ID`, `resolveId`, `load`), `apps/gallery/src/env.d.ts`, `apps/gallery/src/app.tsx` (`const brand = jplimack;`, the sidebar `Logo` element), `apps/gallery/src/main.tsx`, `apps/gallery/src/favicon.ts` (T-0351), `apps/gallery/tsconfig.json` (`include`), Makefile `gallery`.
2. `vite-plugin-brand.ts`: constants `VIRTUAL_ID = "virtual:jp-brand"`, `RESOLVED_ID = `\0${VIRTUAL_ID}``, `IDENTIFIER = /^[A-Za-z_$][\w$]*$/` (`"default"` matches it). `brandPlugin` throws the AC2 error when `!IDENTIFIER.test(exportName)`, then returns `{ name: "jp-brand", resolveId(id) { return id === VIRTUAL_ID ? RESOLVED_ID : undefined; }, load(id) { if (id !== RESOLVED_ID) return undefined; return `export { ${exportName} as default } from ${JSON.stringify(module)};`; } }`. One-line JSDoc on `brandPlugin`.
3. `vite.config.ts`: `const brandFile = process.env.JP_GALLERY_BRAND;` `const brandModule = brandFile ? resolve(brandFile) : join(stylesSrc, "brand/jplimack.ts");` `const brandExport = brandFile ? process.env.JP_GALLERY_BRAND_EXPORT || "default" : "jplimack";` (`""` counts as unset for both) add `brandPlugin({ module: brandModule, exportName: brandExport })` to `plugins` (after `manifestPlugin(repoRoot)`); set `server: { fs: { allow: [repoRoot, dirname(brandModule)] } }` (import `dirname` and `resolve` from `node:path` beside `join`).
4. `env.d.ts`: add `declare module "virtual:jp-brand" { import type { Brand } from "@jplimack/styles/brand"; const brand: Brand; export default brand; }`.
5. `app.tsx`: replace `import { jplimack } from "@jplimack/styles/brand";` and `const brand = jplimack;` with `import brand from "virtual:jp-brand";`; pass `brand={brand}` to the sidebar `<Logo>`. `favicon.ts`: use the virtual brand instead of `jplimack`. `main.tsx`: add `document.title = `${brand.name} Styles`;` (import the virtual brand).
6. `tsconfig.json` `include`: add `"vite-plugin-brand.ts"` and `"test-fixtures"`.
7. Makefile `gallery`: `gallery: build ## Serve the gallery and brand book. BRAND=path/to/brand.tsx previews another brand (default export).` with recipe `JP_GALLERY_BRAND="$(if $(BRAND),$(abspath $(BRAND)),)" $(call pnpm-run,$(GALLERY),dev)`. An empty `BRAND` yields `JP_GALLERY_BRAND=""`, which `vite.config.ts` treats as unset.
8. Gates: `make typecheck`, `make test`, `make gallery-build` (default brand), `make lint` (unsandboxed).
9. Browser check as AC4, light and dark. Brand-book pages from T-0410 to T-0418 read the `brand` prop passed by `app.tsx`, so whichever of them exist follow the injected brand too; list the pages checked in the report.
10. Pitfall: no test may import `app.tsx`, `main.tsx` or `favicon.ts` in the `docs` vitest project, which has no `jp-brand` plugin; the plugin test imports only the plugin and `vite.config.ts`.
