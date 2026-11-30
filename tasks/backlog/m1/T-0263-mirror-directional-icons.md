---
id: T-0263
title: Mirror directional chevrons in right-to-left layout
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: [T-0006, T-0013]
awaits: []
lanes: []
touches: [tools/rtl-icons.test.ts, packages/styles/manifest.generated.json, packages/styles/src/components/pagination/pagination.css, packages/styles/src/components/breadcrumbs/breadcrumbs.css, packages/styles/src/components/breadcrumbs/breadcrumbs.tsx, packages/styles/src/components/sidebar/sidebar.css]
reuses: []
profile: ""
relates_to: [T-0013, T-0262, T-0265]
derived_from: "E-003 proven-when: right-to-left; grooming audit 2026-11-29: menu, calendar, carousel, lightbox and tree mirror their chevrons in RTL; pagination, breadcrumbs and sidebar do not"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0006, T-0013]
---

## Outcome
In a right-to-left layout, every library chevron that points "back", "forward" or "next level" points the mirrored way.

## Out of scope
- Chevrons inside examples (`*.examples.tsx`) or apps: their authors' choice.
- Up/down chevrons (sort indicators, select and accordion icons): not directional in the inline axis.
- Carousel and Lightbox, Calendar, Menu, Tree: already mirror (`carousel.css:45`, `lightbox.css:75`, `menu.css:93`, `tree.css:76` with `:dir(rtl)`; `calendar.css:84` with `[dir="rtl"]`).
- DataTable's pager: T-0013 replaces it with `Pagination`, which this task mirrors; DataTable then imports no horizontal chevron.
- Sidebar's `ChevronDownIcon` (section disclosure): vertical, not mirrored.
- Physical CSS properties — T-0262; Carousel scrolling direction — T-0264.

## Acceptance criteria
- AC1. Given every component folder, when a non-example, non-test `.tsx` file in it mentions `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronsLeftIcon`, `ChevronsRightIcon` or `ArrowRightIcon`, then that folder's `<slug>.css` matches `RTL_RULE` (`:dir(rtl)` or `[dir="rtl"]`). Positive control: the same function over the fixture `{ "x/x.tsx": "import { ChevronRightIcon }", "x/x.css": ".x {}" }` returns `["x"]`.
- AC2. Given `pagination.css`, `breadcrumbs.css` and `sidebar.css`, when they are read, then they contain, respectively, the rules `.jp-pagination__control:dir(rtl) svg { scale: -1 1; }`, `.jp-breadcrumbs__separator:dir(rtl) > svg { scale: -1 1; }` and `.jp-sidebar__toggle:dir(rtl) svg { scale: -1 1; }`.
- AC3. Given the regenerated manifest, when the `Breadcrumbs` part's `separator` prop doc is read, then its description ends with "An SVG separator is mirrored in right-to-left layouts."

## Cases not decided here
- A custom Breadcrumbs `separator` that is text ("/", "›"): not mirrored (the rule targets `svg` only); "›" in RTL text may already be mirrored by the browser's bidi mirroring for paired glyphs — not decided here, T-0265 looks.
- A new component that uses one of these icons: AC1 makes it add a `:dir(rtl)` rule.

## Tests to write first
- AC1 — "mirrors directional icons in right-to-left layout" — `tools/rtl-icons.test.ts` (new), vitest project `tools`, run with `make test FILTER=rtl-icons` — `expect(foldersMissingRtlRule(sources)).toEqual([])` and `expect(foldersMissingRtlRule(FIXTURE)).toEqual(["x"])` — fails until the CSS rules are added, with received `["breadcrumbs", "pagination", "sidebar"]` (checked 2026-11-29 after T-0013 landed: `data-table` no longer appears).
- AC2 — "mirrors each chevron with the scoped rule" — same file — for each `[file, rule]` of `MIRROR_RULES` (the three pairs of AC2), `expect(sources[file]?.replace(/\s+/g, " ")).toContain(rule)` — fails until implemented because none of the three rules exists.
- AC3 — "documents that the SVG separator is mirrored" — same file — reads `packages/styles/manifest.generated.json` from disk into `MANIFEST` and asserts `expect(separator?.description).toMatch(/An SVG separator is mirrored in right-to-left layouts\.$/)`, where `separator` is the `separator` prop of the part named `Breadcrumbs` of the component with slug `breadcrumbs` — fails until implemented because the description is "What is drawn between items. It is hidden from assistive technology."

## Provides
- `tools/rtl-icons.test.ts` with module-private `DIRECTIONAL_ICON = /\b(?:ChevronLeftIcon|ChevronRightIcon|ChevronsLeftIcon|ChevronsRightIcon|ArrowRightIcon)\b/`, `RTL_RULE = /:dir\(rtl\)|\[dir="rtl"\]/` and `foldersMissingRtlRule(sources: Record<string, string>): string[]` (keys are `<slug>/<file>` paths, values file contents; returns sorted slugs).
- Mirrored chevrons in Pagination, Breadcrumbs and the SidebarToggle in right-to-left layouts (AC2); DataTable inherits Pagination's after T-0013.

## Relies on
- T-0013 — DataTable pages with `Pagination`: `data-table.tsx` no longer imports `ChevronLeftIcon`/`ChevronRightIcon` (done; without it AC1 would also report `data-table`).
- The vitest project `tools` (`{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`, in `vitest.config.ts` since wave 1). The test lives in `tools/` and reads files with `node:fs`: under vitest an imported `.css?raw` is an empty string (`tasks/lessons.md`, T-0262), and `packages/styles/tsconfig.json` loads no Node types.
- `COMPONENTS_DIR: string`, `STYLES_DIR: string` and `componentSlugs(): string[]` from `tools/lib.ts`, and `interface Manifest` from `packages/styles/src/internal/define.ts` (exist).

## Contract
None: no prop, class, token or CSS variable changes; the Breadcrumbs `separator` JSDoc gains one sentence. Visual change in right-to-left layouts only.

## Measurement
- Benchmark: None: three one-line rules; `make pack-check` runs as the size gate (40 kB gzip, AGENTS.md).
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline `FIXTURE` record in the test (AC1 positive control), exactly `{ "x/x.tsx": "import { ChevronRightIcon }", "x/x.css": ".x {}" }`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: none finished of the same shape. T-0262 (same wave) is a sibling disk-reading CSS guard
  in `tools/`; the two files share no code.
- Pre-flight 2026-11-29 against the tree after wave 1: the test was moved from
  `packages/styles/src/rtl-icons.test.ts` (an `import.meta.glob` of `?raw` CSS, which vitest turns
  into empty strings, so AC1 and AC2 could never pass) to `tools/rtl-icons.test.ts` reading from disk.
  A grep of non-example, non-test component `.tsx` files finds directional icons in breadcrumbs,
  calendar, carousel, lightbox, menu, pagination, sidebar and tree; of those only breadcrumbs,
  pagination and sidebar lack a `:dir(rtl)`/`[dir="rtl"]` rule. The anchors in step 3 and the
  `separator` JSDoc exist as quoted; the current manifest description is "What is drawn between
  items. It is hidden from assistive technology." The step-2 test file typechecks with Node types.

## Build notes
1. Read `components/carousel/carousel.css` lines 45-47 (the pattern: `.jp-carousel__nav:dir(rtl) > svg { scale: -1 1; }`), `pagination/pagination.tsx` (`control()` renders the chevron as the child of a Button with class `jp-pagination__control`), `breadcrumbs/breadcrumbs.tsx` (separator inside `span.jp-breadcrumbs__separator`), `sidebar/sidebar.tsx` around line 215 (`SidebarToggle`: an IconButton with class `jp-sidebar__toggle` showing `ChevronsLeftIcon` or `ChevronsRightIcon`).
2. Write `tools/rtl-icons.test.ts` first, exactly:
   ```ts
   import { readdirSync, readFileSync } from "node:fs";
   import { join } from "node:path";
   import { describe, expect, it } from "vitest";
   import type { Manifest } from "../packages/styles/src/internal/define.ts";
   import { COMPONENTS_DIR, componentSlugs, STYLES_DIR } from "./lib.ts";

   const DIRECTIONAL_ICON =
     /\b(?:ChevronLeftIcon|ChevronRightIcon|ChevronsLeftIcon|ChevronsRightIcon|ArrowRightIcon)\b/;
   const RTL_RULE = /:dir\(rtl\)|\[dir="rtl"\]/;
   const FIXTURE: Record<string, string> = {
     "x/x.tsx": "import { ChevronRightIcon }",
     "x/x.css": ".x {}",
   };
   const MIRROR_RULES: Array<[file: string, rule: string]> = [
     ["pagination/pagination.css", ".jp-pagination__control:dir(rtl) svg { scale: -1 1; }"],
     ["breadcrumbs/breadcrumbs.css", ".jp-breadcrumbs__separator:dir(rtl) > svg { scale: -1 1; }"],
     ["sidebar/sidebar.css", ".jp-sidebar__toggle:dir(rtl) svg { scale: -1 1; }"],
   ];

   /** Slugs whose component code draws a horizontal chevron but whose CSS has no right-to-left rule. */
   function foldersMissingRtlRule(sources: Record<string, string>): string[] {
     const missing = new Set<string>();
     for (const [path, text] of Object.entries(sources)) {
       if (!path.endsWith(".tsx") || !DIRECTIONAL_ICON.test(text)) continue;
       const slug = path.slice(0, path.indexOf("/"));
       if (!RTL_RULE.test(sources[`${slug}/${slug}.css`] ?? "")) missing.add(slug);
     }
     return [...missing].sort();
   }

   function isSource(file: string): boolean {
     if (file.endsWith(".examples.tsx") || file.endsWith(".test.tsx")) return false;
     return file.endsWith(".tsx") || file.endsWith(".css");
   }

   // Read from disk: vitest replaces imported CSS, `?raw` included, with an empty string.
   const sources: Record<string, string> = Object.fromEntries(
     componentSlugs().flatMap((slug) =>
       readdirSync(join(COMPONENTS_DIR, slug))
         .filter(isSource)
         .map((file) => [`${slug}/${file}`, readFileSync(join(COMPONENTS_DIR, slug, file), "utf8")]),
     ),
   );
   const MANIFEST = JSON.parse(
     readFileSync(join(STYLES_DIR, "manifest.generated.json"), "utf8"),
   ) as Manifest;

   describe("right-to-left icons", () => {
     it("mirrors directional icons in right-to-left layout", () => {
       expect(foldersMissingRtlRule(sources)).toEqual([]);
       expect(foldersMissingRtlRule(FIXTURE)).toEqual(["x"]);
     });

     it("mirrors each chevron with the scoped rule", () => {
       for (const [file, rule] of MIRROR_RULES) {
         expect(sources[file]?.replace(/\s+/g, " ")).toContain(rule);
       }
     });

     it("documents that the SVG separator is mirrored", () => {
       const separator = MANIFEST.components
         .find((component) => component.slug === "breadcrumbs")
         ?.partDocs.find((part) => part.name === "Breadcrumbs")
         ?.props.find((prop) => prop.name === "separator");
       expect(separator?.description).toMatch(
         /An SVG separator is mirrored in right-to-left layouts\.$/,
       );
     });
   });
   ```
   Run `make test FILTER=rtl-icons` and see the three failures listed in Tests to write first.
3. Add each rule after the last existing rule for the same class in its file (pagination after the rule that starts `.jp-pagination .jp-pagination__control {` at line 18, breadcrumbs after `.jp-breadcrumbs__separator`, sidebar after the rule whose selector list ends `.jp-sidebar__toggle:focus-visible` and whose body is `outline: var(--jp-ring-width) solid var(--jp-color-ring); outline-offset: -2px;`, about line 153), written over three lines as Biome formats CSS:
   - `pagination.css`: `.jp-pagination__control:dir(rtl) svg { scale: -1 1; }`
   - `breadcrumbs.css`: `.jp-breadcrumbs__separator:dir(rtl) > svg { scale: -1 1; }`
   - `sidebar.css`: `.jp-sidebar__toggle:dir(rtl) svg { scale: -1 1; }`
4. In `breadcrumbs.tsx`, change the `separator` JSDoc's first line to "What is drawn between items. It is hidden from assistive technology. An SVG separator is mirrored in right-to-left layouts." (keep `@default <ChevronRightIcon />` on its own line), then `make generate`.
5. Browser check: `make gallery`, once with the top-bar theme toggle on light and once on dark, on http://localhost:5173/#/components/pagination, `#/components/breadcrumbs` and `#/components/sidebar`. Left to right: Previous points left, Next right, breadcrumb chevrons right, the expanded sidebar toggle's double chevron left — as before. Then in DevTools set `dir="rtl"` on each example's `.g-preview` element: Previous points right, Next left, First/Last double chevrons outward (right/left), breadcrumb chevrons left, the expanded sidebar toggle's double chevron right.
6. Gates: `make generate`, `make typecheck` (`tools/tsconfig.json` covers `tools/*.test.ts`), `make test`, `make pack-check`, then `make lint`, which needs an unsandboxed run; if that run is not approved, report lint as not run.

## Evidence
- Built by a Haiku builder from this specification, merged after an independent Opus review of the wave-2 diff, commit 0562cc9, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2226 passed. `make test-react18`: 2226 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: stdio and http, 10 tools. `make generate-check`: pass.
