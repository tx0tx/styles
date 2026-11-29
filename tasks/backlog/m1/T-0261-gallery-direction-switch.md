---
id: T-0261
title: Preview gallery examples in right-to-left
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: T-0024
implements: []
depends_on: [T-0260, T-0361]
awaits: [D-015]
lanes: []
touches: [apps/gallery/src/app.tsx, apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/component-page.test.tsx]
reuses: []
profile: ""
relates_to: [T-0201, T-0265, T-0361]
derived_from: "E-003 proven-when: right-to-left; draft T-0024 (browser check needs a way to see components in RTL)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A gallery user switches every component preview and playground on a component page to right-to-left from the top bar.

## Out of scope
- Mirroring the gallery's own chrome (sidebar, top bar, docs pages): only previews change direction.
- Remembering the choice across reloads or in the URL: plain state, like "Preview width".
- Fixing components that look wrong in RTL — T-0262, T-0263, T-0264 and the bugs T-0265 files.

## Acceptance criteria
D-015 is answered: option A.
- AC1. Given `<ComponentPage component={drawer} previewWidth="100%" direction="rtl" />` (the Drawer doc, which has a playground and three examples), when it renders, then the container holds exactly 4 `.g-preview` elements and each has `dir="rtl"` (the playground's included).
- AC2. Given the same page with `direction="rtl"`, when the Drawer `Sides` example's "From start" button is clicked, then the opened dialog has `data-swipe-direction="right"`. Positive control: a second test in the same file renders the page with `direction="ltr"`, clicks the same button and sees `"left"`.
- AC3. Given the gallery at http://localhost:5173/#/components/drawer, when the top-bar select named "Reading direction" is set to "Right to left", then every `.g-preview` on the page has `dir="rtl"`; on first load the select shows "Left to right" and the previews have `dir="ltr"`.

## Cases not decided here
- Pages other than component pages (brand, docs, tokens, theme picker): unaffected by the switch; not decided here because nothing there needs RTL review yet.
- Switching direction while a popup is open: the preview re-renders; popups portalled to `document.body` keep the body's direction (`ltr`). Base UI positions them using the provider's direction, and their own text direction comes from the document. Recorded for T-0265 to look at; no criterion here.

## Tests to write first
- AC1 — "previews every example in the chosen reading direction" — `apps/gallery/src/pages/component-page.test.tsx` (created by T-0361, a dependency of this task, with its `renderPage(slug: string)` helper and the `scrollIntoView`/`ResizeObserver` stubs; add a `describe("reading direction", () => { … })` block holding this task's tests to the end of the file), vitest project `docs` — asserts `const previews = container.querySelectorAll(".g-preview"); expect(previews).toHaveLength(4);` and `for (const preview of previews) expect(preview).toHaveAttribute("dir", "rtl");` — fails until implemented because no `.g-preview` has a `dir` attribute (and `make typecheck` rejects the unknown `direction` prop).
- AC2 — "gives the previews the reading direction context" — same file — clicks `screen.getByRole("button", { name: "From start" })` and asserts `expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "right")`; the positive control, in the same test file as a second `it`, renders `direction="ltr"` and asserts `"left"` — the `rtl` case fails until implemented because nothing supplies a `DirectionProvider`, so the drawer reports `"left"`.
- AC3 — browser check, build notes step 6 (no unit test: `App` imports the `virtual:jp-manifest` Vite module, which no vitest project resolves) — fails before because the top bar has no "Reading direction" select.

## Provides
- `ComponentPage` prop `direction: TextDirection` (gallery-internal, not a library API); every `.g-preview` on a component page carries `dir={direction}` inside a `DirectionProvider` (AC1, AC2).
- The top-bar select named "Reading direction" with options "Left to right" (`ltr`, default) and "Right to left" (`rtl`) (AC3). T-0265 relies on this switch.

## Relies on
- T-0361 — `apps/gallery/src/pages/component-page.test.tsx`, which T-0361 creates; this task adds its tests to that file.
- T-0260 — `export { DirectionProvider, type DirectionProviderProps, type TextDirection } from "@base-ui/react/direction-provider";` in `packages/styles/src/index.ts`, i.e. `DirectionProvider` and `TextDirection` importable from `@jplimack/styles`.
- Shared file: `apps/gallery/src/pages/component-page.test.tsx` exists before this task starts (T-0361, a dependency, creates it with a `renderPage(slug)` helper). This task adds its tests to it and changes `renderPage` to pass `direction="ltr"`, the prop this task makes required, so T-0361's tests keep compiling.

## Contract
None: gallery-internal props only; the library's public API is unchanged by this task.

## Measurement
- Benchmark: None: one select and one wrapper per preview.
- Size: `make gallery-build` must succeed; the gallery has no size budget.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
- The generated manifest, imported in the test as `import manifest from "../../../../packages/styles/manifest.generated.json" with { type: "json" };` (the style of `packages/styles/src/manifest.test.tsx`). The JSON's `category` is typed `string`, not `Category`, so look the doc up through the library type:
  ```tsx
  import { type ComponentDoc, type Manifest } from "@jplimack/styles";

  function doc(slug: string): ComponentDoc {
    const found = (manifest as unknown as Manifest).components.find((c) => c.slug === slug);
    if (!found) throw new Error(`manifest has no ${slug}`);
    return found;
  }
  ```
  If the file already exists with T-0361's `renderPage(slug)` helper, reuse that helper's lookup instead and add a `direction` argument to it.

## Readiness
D-015 is answered (option A, 2026-11-29); this task is written for that answer. All other Definition of Ready items hold. Exemplar: the existing "Preview width" select in `app.tsx` (state in `App`, passed through `Page` to `ComponentPage`).

## Build notes
1. Read `apps/gallery/src/app.tsx` (the `PREVIEW_WIDTHS` constant, the `previewWidth` state, the top-bar `Select`, and `Page`), `apps/gallery/src/pages/component-page.tsx` (`Playground` and `ComponentPage`), `apps/gallery/src/gallery.css` (`.g-topbar__tools`), and `apps/gallery/src/docs/pages.test.tsx` (test style for the `docs` project).
2. Write the test first. Imports: `render, screen` from `@testing-library/react`, `userEvent` from `@testing-library/user-event`, `beforeAll, describe, expect, it, vi` from `vitest`, `ComponentPage` from `./component-page.tsx`, plus the Fixtures lookup. In `beforeAll`, stub what jsdom lacks, as `packages/styles/src/components/command-palette/command-palette.test.tsx` does: `Element.prototype.scrollIntoView = () => {};` and `vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });`. Render `<ComponentPage component={doc("drawer")} previewWidth="100%" direction="rtl" />` (or `"ltr"` for the control). Run `make test FILTER=component-page` and see AC1 and AC2's `rtl` case fail.
3. In `app.tsx`: add `type TextDirection` inside the braces of the existing `import { … } from "@jplimack/styles";` (line 2); add `const READING_DIRECTIONS = [{ value: "ltr", label: "Left to right" }, { value: "rtl", label: "Right to left" }];` after `PREVIEW_WIDTHS`; state `const [direction, setDirection] = useState<TextDirection>("ltr");`; a second `<Select size="sm" aria-label="Reading direction" items={READING_DIRECTIONS} value={direction} onValueChange={(next) => setDirection(next === "rtl" ? "rtl" : "ltr")} />` placed right after the "Preview width" select; change `Page` to `function Page({ route, previewWidth, direction }: { route: string; previewWidth: string; direction: TextDirection })`, pass `direction={direction}` to `ComponentPage` inside it and `direction={direction}` to `<Page …>` in `App`.
4. In `component-page.tsx`: add `DirectionProvider` and `type TextDirection` to the existing named import from `@jplimack/styles`. Change `Playground` to `function Playground({ component, direction }: { component: ComponentDoc; direction: TextDirection })` and `ComponentPage`'s props to `{ component: ComponentDoc; previewWidth: string; direction: TextDirection }`; pass `direction={direction}` to `<Playground …>`. Wrap both `.g-preview` divs (the playground's and the examples') as `<DirectionProvider direction={direction}><div className="g-preview" dir={direction} …existing attributes>…</div></DirectionProvider>`.
5. Gates: `make generate`, `make typecheck`, `make test`, `make gallery-build`.
6. Browser check (owner's taste: structure and typography, no new decoration): `make gallery`, open http://localhost:5173/#/components/drawer at 1280 px wide, once with the top-bar theme toggle on light and once on dark. In both: the select named "Reading direction" sits right after "Preview width", shows "Left to right", has the same height, border and 10rem width as "Preview width" (the `.g-topbar__tools .jp-select` rule), and the top bar stays one line; in DevTools every `.g-preview` has `dir="ltr"`. Choose "Right to left": the Sides example's buttons read "From start, From end, From top, From bottom" from right to left, "From start" opens the drawer against the right edge, and every `.g-preview` has `dir="rtl"`. Choose "Left to right": the order and edges return.
7. Pitfalls: `make lint` (Biome sorted imports) is run by the owner; the select's labels are gallery text, not library strings, so they need no translation props.
