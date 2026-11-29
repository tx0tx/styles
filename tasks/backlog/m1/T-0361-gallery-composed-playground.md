---
id: T-0361
title: Render composed playgrounds on gallery component pages
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0041
implements: []
depends_on: [T-0360, T-0352]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/playground-code.ts, apps/gallery/src/pages/playground-code.test.ts, apps/gallery/src/pages/component-page.test.tsx]
reuses: [T-0352]
profile: ""
relates_to: [T-0362, T-0261]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'currently show a useless bare-root snippet'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A gallery visitor can tweak a multi-part component's root props on a working composed preview and copy JSX that includes its parts.

## Out of scope
- Adding playground files beyond Dialog: T-0363, T-0364, T-0365.
- Chart components' empty playground (root looked up in the wrong entry): T-0362.
- New control kinds (arrays, aliased unions such as `DrawerSide`): not planned in this slice; aliased unions get no control today and keep none.

## Acceptance criteria
- AC1. Given the template `"<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>"`, when `composeSnippet(template, { modal: false, defaultOpen: true })` runs, then it returns `"<Dialog modal={false} defaultOpen>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>"`; and `composeSnippet(template, {})` returns `"<Dialog>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>"` (the spread and its leading space removed).
- AC2. Given attribute values, in this order, `side: "start"`, `label: 'Say "hi"'`, `arrow: true`, `modal: false`, `defaultValue: ["list"]`, `style: { maxWidth: "32rem" }`, `count: 3`, `open: undefined`, `title: ""`, when `formatAttributes` runs, then it returns exactly these seven strings, in order: `side="start"`, `label={"Say \"hi\""}`, `arrow`, `modal={false}`, `defaultValue={["list"]}`, `style={{"maxWidth":"32rem"}}`, `count={3}` (strings quoted, or JSON in braces when they hold a quote or newline; `true` as a bare name; `false` as `{false}`; other values as JSON in braces; `undefined` and `""` omitted).
- AC3. Given the Dialog `ComponentDoc` from `manifest.generated.json`, when `ComponentPage` renders, then the `.g-playground .g-preview` element contains a button named "Delete project" from the composed tree, the `.g-playground .g-code code` text starts `<Dialog`, and after the `modal` checkbox is clicked (unchecking it) that text contains `modal={false}`.
- AC4. Given the Button `ComponentDoc`, when `ComponentPage` renders, then the `.g-playground .g-code code` text is exactly `<Button>Save changes</Button>` (the bare-root path for components without `playgroundJsx` keeps its output). Positive control: the same selector on the Dialog page (AC3) reads the composed snippet, so the observer sees the composed path when it is taken.
- AC5. Given the dev gallery at http://localhost:5173/#/components/dialog, in light and in dark, when the "Delete project" button inside the Playground section's preview frame is clicked, then the dialog opens over the page with the scheme's surface (light: paper surface, dark ink text; dark: dark surface, light text) and a visible focus ring on its first focusable control; Escape closes it; unchecking `modal` changes the code block to contain `modal={false}` and the code block wraps or scrolls inside its frame without horizontal page scroll; and the copied code, pasted in place of the JSX of `Confirmation` in `dialog.examples.tsx`, passes `make typecheck` (manual check, reverted).

## Cases not decided here
- `false` for a prop whose default is `true` (e.g. `modal`): shown as `modal={false}` — AC2 decides it (the existing bare-root `formatJsx` drops `false`, which is correct only for props defaulting to false; the bare path keeps its current behaviour).
- A playground module missing for a component that has `playgroundJsx`: renders `<p>Playground not found.</p>` through `lazyExport`'s `missing` (T-0352's behaviour).

## Tests to write first
- AC1 — `replaces the props spread with the current attributes` and `drops the spread when no attribute is set` — `apps/gallery/src/pages/playground-code.test.ts`, vitest project `docs` — `expect(composeSnippet(template, …)).toBe(…)` with AC1's two exact strings; fails because `./playground-code.ts` does not exist.
- AC2 — `formats each attribute value as JSX` — same file — `expect(formatAttributes(values)).toEqual(["side=\"start\"", "label={\"Say \\\"hi\\\"\"}", "arrow", "modal={false}", "defaultValue={[\"list\"]}", "style={{\"maxWidth\":\"32rem\"}}", "count={3}"])`; fails because the module does not exist (today's inline logic in `formatJsx` would print `defaultValue={list}`).
- AC3 — `shows the composed preview and its code for Dialog` — `apps/gallery/src/pages/component-page.test.tsx`, vitest project `docs` — `await within(preview).findByRole("button", { name: "Delete project" })` where `preview = container.querySelector(".g-playground .g-preview") as HTMLElement` (the Confirmation example on the same page also has a "Delete project" button, hence the `within`); `expect(code.textContent?.startsWith("<Dialog")).toBe(true)`; `await userEvent.click(screen.getByLabelText("modal"))`; `expect(code.textContent).toContain("modal={false}")`. Fails because the code block shows the bare-root `<Dialog />` and the preview has no trigger.
- AC4 — `keeps the bare-root playground for Button` — same file — `expect(container.querySelector(".g-playground .g-code code")?.textContent).toBe("<Button>Save changes</Button>")`. Regression guard: passes before and after; it fails only if the refactor breaks the bare-root path.
- AC5 — browser check, light and dark, recorded in the report.

## Provides
- `apps/gallery/src/pages/playground-code.ts`:
  - `export function formatAttributes(values: Record<string, unknown>): string[]`
  - `export function formatJsx(name: string, values: Record<string, unknown>, children: string | undefined): string` (moved from component-page.tsx; keeps its current output for the bare-root path, dropping `false`)
  - `export function composeSnippet(template: string, values: Record<string, unknown>): string`
- `apps/gallery/src/pages/component-page.test.tsx` with `Element.prototype.scrollIntoView` and `ResizeObserver` stubs in `beforeAll` and a `renderPage(slug: string)` helper that renders `<ComponentPage component={doc} previewWidth="100%" />` for the manifest entry with that slug (T-0362 adds its tests here).
- `ComponentPage` renders `<slug>.playground.tsx`'s `Playground` export with `{ ...component.playground.props, ...changed }` when `component.playgroundJsx` is set (AC3).

## Relies on
- T-0360 — `ComponentDoc.playgroundJsx?: string`, the `Playground` export shape of `<slug>.playground.tsx`, and `dialog.playground.tsx` with `playground: {}` in `dialog.meta.ts`, whose trigger is the "Delete project" `DialogTrigger` (T-0360 Build notes 4) that AC3 queries.
- T-0352 — `lazyExport<P extends object>(key: string, load: () => Promise<Record<string, unknown>>, name: string, missing: ComponentType<P>): LazyExoticComponent<ComponentType<P>>` from `apps/gallery/src/lazy-export.ts`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: no hot path. `make gallery-budget` must still pass (playground files load on demand with their page).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json` imported with `with { type: "json" }` in `component-page.test.tsx` (as `manifest.test.tsx` does), for the Dialog and Button docs.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/pages/component-page.tsx` (`controlFor`, `parseDefault`, `formatJsx`, `Playground`), `apps/gallery/src/lazy-export.ts`, `apps/gallery/src/ui.tsx` (`CodeBlock` renders `<pre><code>`), and `packages/styles/src/components/dialog/dialog.playground.tsx`.
2. Write `playground-code.test.ts`, then `playground-code.ts`:
   ```ts
   /** JSX attribute text for each set value, in the order given. */
   export function formatAttributes(values: Record<string, unknown>): string[] {
     return Object.entries(values).flatMap(([key, value]) => {
       if (value === undefined || value === "") return [];
       if (value === true) return [key];
       if (typeof value === "string")
         // A quote or newline cannot sit inside a JSX string attribute.
         return [/["\n]/.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`];
       return [`${key}={${JSON.stringify(value)}}`];
     });
   }
   ```
   `formatJsx(name, values, children)` keeps its signature and output: it filters out `false` entries, then `const open = [name, ...formatAttributes(kept)].join(" ")` and returns as today. `composeSnippet(template, values)`: `const attributes = formatAttributes(values); return template.replace(" {...props}", attributes.length > 0 ? ` ${attributes.join(" ")}` : "");`. Delete `formatJsx` from `component-page.tsx` and import it.
3. In `component-page.tsx`, at module level:
   ```tsx
   const playgroundLoaders = import.meta.glob<Record<string, unknown>>(
     "../../../../packages/styles/src/components/*/*.playground.tsx",
   );

   function PlaygroundMissing() {
     return <p>Playground not found.</p>;
   }

   function composedPlayground(
     slug: string,
   ):
     | ComponentType<Record<string, unknown>>
     | LazyExoticComponent<ComponentType<Record<string, unknown>>> {
     const entry = Object.entries(playgroundLoaders).find(([path]) =>
       path.endsWith(`/${slug}/${slug}.playground.tsx`),
     );
     return entry
       ? lazyExport<Record<string, unknown>>(entry[0], entry[1], "Playground", PlaygroundMissing)
       : PlaygroundMissing;
   }
   ```
4. In `Playground`, keep every hook call (`useState`) before any `return`. Replace `if (!Root || !component.playground) return null;` and the code after `changed` with: `if (!component.playground) return null;` `const initial = component.playground.props ?? {};` then, when `component.playgroundJsx` is set: `const Composed = composedPlayground(component.slug);` preview = `<Suspense fallback={<p className="g-meta">Loading playground…</p>}><Composed {...initial} {...changed} /></Suspense>` and code = `composeSnippet(component.playgroundJsx, { ...initial, ...changed })`; otherwise `if (!Root) return null;` preview = `createElement(Root, { ...initial, ...changed }, children)` and code = `formatJsx(component.name, changed, children)` (exactly today's bare-root path). Render the preview inside the existing `<ErrorBoundary key={JSON.stringify(changed)}>` and the code in the existing `CodeBlock`.
5. The section renders when `component.playground` is set (unchanged condition in `ComponentPage`).
6. `component-page.test.tsx`: create it, or add to it when it already exists (T-0261 also creates it; the order between the two tasks is not fixed). `renderPage(slug)`: `const docs = manifest.components as unknown as ComponentDoc[];` `const doc = docs.find((candidate) => candidate.slug === slug); if (!doc) throw new Error(`no manifest entry for ${slug}`); return render(<ComponentPage component={doc} previewWidth="100%" />);` — when T-0261 has landed first, `ComponentPage` requires `direction`, and the helper passes `direction="ltr"` as well. Stub in `beforeAll`: `Element.prototype.scrollIntoView = () => {};` and `vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });`, as `packages/styles/src/components/command-palette/command-palette.test.tsx` does. Use `userEvent` (named import from `@testing-library/user-event`).
7. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then AC5 at http://localhost:5173/#/components/dialog in light and dark.
