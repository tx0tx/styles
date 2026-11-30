---
id: T-0261
title: Preview gallery examples in right-to-left
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: T-0024
implements: []
depends_on: [T-0260, T-0353, T-0361]
awaits: []
lanes: []
touches: [apps/gallery/src/app.tsx, apps/gallery/src/app-direction.test.tsx, apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/component-route.tsx, apps/gallery/src/pages/component-page-direction.test.tsx]
reuses: []
profile: ""
relates_to: [T-0201, T-0265, T-0361, T-0362, T-0372]
derived_from: "E-003 proven-when: right-to-left; draft T-0024 (browser check needs a way to see components in RTL)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0260, T-0353, T-0361]
---

## Outcome
A gallery user switches every component preview and playground on a component page to right-to-left from the top bar.

## Out of scope
- Mirroring the gallery's own chrome (sidebar, top bar, docs pages): only previews change direction.
- Remembering the choice across reloads or in the URL: plain state, like "Preview width".
- Fixing components that look wrong in RTL — T-0262, T-0263, T-0264 and the bugs T-0265 files.
- A browser check: the owner stopped browser testing; every criterion is proven by a vitest test.

## Acceptance criteria
D-015 is answered: option A.
- AC1. Given `<ComponentPage component={drawer} previewWidth="100%" direction="rtl" />` (the Drawer doc, which has a playground and three examples), when it renders, then the container holds exactly 4 `.g-preview` elements and each has `dir="rtl"` (the playground's included).
- AC2. Given the same page with `direction="rtl"`, when the Drawer `Sides` example's "From start" button is clicked, then the opened dialog has `data-swipe-direction="right"`. Positive control: a second test in the same file renders the page with `direction="ltr"`, clicks the same button and sees `"left"`.
- AC3. Given `<App />` on `#/components/drawer`, when the top-bar select named "Reading direction" is opened and "Right to left" is chosen, then the four `.g-preview` elements inside `#main` have `dir="rtl"`; before the choice the select's text is "Left to right" and all four have `dir="ltr"`.

## Cases not decided here
- Pages other than component pages (brand, docs, tokens, theme picker, recipes): unaffected by the switch; not decided here because nothing there needs RTL review yet.
- Switching direction while a popup is open: the preview re-renders; popups portalled to `document.body` keep the body's direction (`ltr`). Base UI positions them using the provider's direction, and their own text direction comes from the document. Recorded for T-0265 to look at; no criterion here.
- `ComponentPage` rendered without `direction` (every existing caller in `component-page.test.tsx`, T-0361 and T-0362): the prop is optional and defaults to `"ltr"`, decided here so those tests stay untouched.

## Tests to write first
- AC1 — "previews every example in the chosen reading direction" — new file `apps/gallery/src/pages/component-page-direction.test.tsx` (its own file, so it never conflicts with the tests other tasks append to `component-page.test.tsx`), vitest project `docs`, `make test FILTER=component-page-direction` — `const previews = container.querySelectorAll(".g-preview"); expect(previews).toHaveLength(4);` and `for (const preview of previews) expect(preview).toHaveAttribute("dir", "rtl");` — fails before because no `.g-preview` has a `dir` attribute (checked in the wave-8 copy: the count of 4 already holds, the `dir` assertion fails).
- AC2 — "gives the previews the right-to-left context" — same file — `await userEvent.click(await screen.findByRole("button", { name: "From start" }, { timeout: FIND_TIMEOUT_MS }))` then `expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "right")` — fails before because nothing supplies a `DirectionProvider`, so the drawer reports `"left"`. Positive control in the same file, "keeps the left-to-right context by default": the same steps with `direction="ltr"` expect `"left"` (passes before and after).
- AC3 — "switches every preview to right-to-left from the top bar" — new file `apps/gallery/src/app-direction.test.tsx`, vitest project `docs` — sets `window.location.hash = "#/components/drawer"`, renders `<ThemeProvider><ThemeEditorProvider><App /></ThemeEditorProvider></ThemeProvider>` (as `app-tokens-query.test.tsx` does); `expect(screen.getByRole("combobox", { name: "Reading direction" })).toHaveTextContent("Left to right")`; `await waitFor(() => expect(previewDirections()).toEqual(["ltr", "ltr", "ltr", "ltr"]), { timeout: FIND_TIMEOUT_MS })`; `await userEvent.click(select)`; `await userEvent.click(await screen.findByRole("option", { name: "Right to left" }))`; `expect(previewDirections()).toEqual(["rtl", "rtl", "rtl", "rtl"])` — fails before because no combobox named "Reading direction" exists.

## Provides
- `ComponentPage` prop `direction?: TextDirection` (default `"ltr"`; gallery-internal, not a library API); every `.g-preview` on a component page carries `dir={direction}` inside a `DirectionProvider` (AC1, AC2).
- `ComponentRoute({ slug, previewWidth, direction }: { slug: string; previewWidth: string; direction: TextDirection })`.
- The top-bar select named "Reading direction" with options "Left to right" (`ltr`, default) and "Right to left" (`rtl`) (AC3). T-0265 relies on this switch.

## Relies on
- T-0353 — the shell's `index` from `virtual:jp-manifest-index` in `apps/gallery/src/app.tsx`, the version of `App` and `Page` that step 3 edits.
- T-0361 — `Playground` in `apps/gallery/src/pages/component-page.tsx` with its single `<div className="g-preview">` wrapping `<ErrorBoundary key={JSON.stringify(changed)}>{preview}</ErrorBoundary>`, which this task wraps.
- T-0260 — `export { DirectionProvider, type DirectionProviderProps, type TextDirection } from "@base-ui/react/direction-provider";` in `packages/styles/src/index.ts`, i.e. `DirectionProvider` and `TextDirection` importable from `@jplimack/styles` (done).

## Contract
None: gallery-internal props only; the library's public API is unchanged by this task.

## Measurement
- Benchmark: None: one select and one wrapper per preview.
- Size: `make gallery-budget` must pass. Measured in the pre-flight copy (wave 8 plus this task): the initial JavaScript grew by under 100 bytes gzipped; no budget change.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
The generated manifest, imported as `component-page.test.tsx` does: `import manifestJson from "../../../../packages/styles/manifest.generated.json" with { type: "json" };` and `const manifest = manifestJson as Manifest;` (`Manifest` from `@jplimack/styles`).

## Readiness
All Definition of Ready items hold.

## Readiness notes
- D-015 is answered (option A, 2026-11-29); this task is written for that answer. Exemplar: the existing "Preview width" select in `app.tsx` (state in `App`, passed through `Page` and `ComponentRoute` to `ComponentPage`).
- Pre-flight 2026-11-30 against wave 8 (T-0353, T-0361, T-0433) applied: all three tests were seen failing before (AC1 on `dir`, AC2 on `"left"`, AC3 on the missing combobox) and passing after; `make typecheck` passes. The browser check was removed (owner stopped browser testing); AC3 is now an `App` test, since `virtual:jp-manifest` resolves in the `docs` vitest project.
- Parallel builds: `app.tsx` is shared with T-0372 and `component-page.tsx` with T-0362. The edits below were applied to copies and combined with `git merge-file` against the wave-8 base: no conflicts. Keep to the exact insertion points; do not touch the `@jplimack/styles` import line of `app.tsx` (T-0372 rewrites it), so `app.tsx` spells the type `"ltr" | "rtl"` instead of importing `TextDirection`.

## Build notes
1. Read `apps/gallery/src/app.tsx` (`PREVIEW_WIDTHS`, the `previewWidth` state, the top-bar `Select`, `Page`), `apps/gallery/src/pages/component-route.tsx`, `apps/gallery/src/pages/component-page.tsx` (`Playground`, `ComponentPage`), and `apps/gallery/src/app-tokens-query.test.tsx` (the `App` test pattern and its timeouts).
2. Write the two test files from "Tests to write first". `component-page-direction.test.tsx` imports `{ type Manifest, ThemeProvider }` from `@jplimack/styles`, `{ render, screen }` from `@testing-library/react`, `{ userEvent }` from `@testing-library/user-event`, `{ describe, expect, it }` from `vitest`, the manifest JSON (Fixtures) and `{ ComponentPage }` from `./component-page.tsx`; constants `FIND_TIMEOUT_MS = 15_000`, `TEST_TIMEOUT_MS = 20_000` (pass `TEST_TIMEOUT_MS` as the third `it` argument of the two click tests); a helper `renderDrawerPage(direction: "ltr" | "rtl")` that finds the `drawer` doc (throw `new Error("no component drawer in the manifest")` when absent) and renders `<ThemeProvider><ComponentPage component={drawer} previewWidth="100%" direction={direction} /></ThemeProvider>`. `app-direction.test.tsx` imports as `app-tokens-query.test.tsx` does plus `screen`, `waitFor` and `userEvent`, has `afterEach(() => { window.location.hash = ""; })`, and the helper `function previewDirections(): (string | null)[]` returning `[...main.querySelectorAll(".g-preview")].map((preview) => preview.getAttribute("dir"))` for `main = document.getElementById("main")` (throw `new Error("missing #main")` when null). jsdom's missing observers are already stubbed by `tools/test-setup.ts`; add no stubs. Run `make test FILTER=direction` and see AC1, AC2's rtl case and AC3 fail.
3. `app.tsx` (four insertions, nothing else):
   - Right after the closing `];` of `PREVIEW_WIDTHS`, a blank line and `const READING_DIRECTIONS = [{ value: "ltr", label: "Left to right" }, { value: "rtl", label: "Right to left" }];` (Biome formats it over four lines).
   - `Page`: add `direction,` after `previewWidth,` in the destructuring and `direction: "ltr" | "rtl";` after `previewWidth: string;` in its type; change `return <ComponentRoute slug={slug} previewWidth={previewWidth} />;` to `return <ComponentRoute slug={slug} previewWidth={previewWidth} direction={direction} />;`.
   - In `App`, directly after `const [editorOpen, setEditorOpen] = useState(false);`: `const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");`.
   - Right after the "Preview width" `<Select … />`: `<Select size="sm" aria-label="Reading direction" items={READING_DIRECTIONS} value={direction} onValueChange={(next) => setDirection(next === "rtl" ? "rtl" : "ltr")} />`, and `<Page route={route} path={path} previewWidth={previewWidth} direction={direction} />`.
4. `component-route.tsx`: add `import type { TextDirection } from "@jplimack/styles";` after the `virtual:jp-manifest` import; the signature becomes `export function ComponentRoute({ slug, previewWidth, direction }: { slug: string; previewWidth: string; direction: TextDirection })` and it renders `<ComponentPage key={slug} component={component} previewWidth={previewWidth} direction={direction} />`.
5. `component-page.tsx`: in the named `@jplimack/styles` import add `DirectionProvider,` after `ComponentDoc,` and `type TextDirection,` after `TabsPanel,`. `Playground`'s signature becomes `function Playground({ component, direction }: { component: ComponentDoc; direction: TextDirection })`; in its return, wrap the `<div className="g-preview">…</div>` as `<DirectionProvider direction={direction}><div className="g-preview" dir={direction}>…unchanged child…</div></DirectionProvider>`. `ComponentPage` destructures `direction = "ltr",` after `previewWidth,` and types it `direction?: TextDirection;`; the playground call becomes `<Playground key={component.slug} component={component} direction={direction} />`; the example preview becomes `<DirectionProvider direction={direction}><div className="g-preview" dir={direction} style={{ maxWidth: previewWidth }}>…unchanged children…</div></DirectionProvider>`. Do not edit the bare-root branch or the imports' first line (T-0362's lines).
6. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so in the report).
7. Pitfalls: the select's labels are gallery text, not library strings, so they need no translation props. Do not put `"use client"` in gallery files.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
