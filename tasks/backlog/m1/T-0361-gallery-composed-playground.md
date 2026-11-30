---
id: T-0361
title: Render composed playgrounds on gallery component pages
kind: feature
state: done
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
touches: [apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/playground-code.ts, apps/gallery/src/pages/playground-code.test.ts, apps/gallery/src/pages/component-page.test.tsx, tools/gallery-budget.ts]
reuses: [T-0352]
profile: ""
relates_to: [T-0362, T-0261]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'currently show a useless bare-root snippet'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0352, T-0360]
---

## Outcome
A gallery visitor can tweak a multi-part component's root props on a working composed preview and copy JSX that includes its parts.

## Out of scope
- Adding playground files beyond Dialog: T-0363, T-0364, T-0365.
- Chart components' empty playground (root looked up in the wrong entry): T-0362.
- New control kinds (arrays, aliased unions such as `DrawerSide`): not planned in this slice; aliased unions get no control today and keep none.
- The reading-direction switch on component pages: T-0261, which depends on this task and extends `renderPage`.

## Acceptance criteria
- AC1. Given the template `"<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>"`, when `composeSnippet(template, { modal: false, defaultOpen: true })` runs, then it returns `"<Dialog modal={false} defaultOpen>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>"`; and `composeSnippet(template, {})` returns `"<Dialog>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>"` (the spread and its leading space removed).
- AC2. Given attribute values, in this order, `side: "start"`, `label: 'Say "hi"'`, `arrow: true`, `modal: false`, `defaultValue: ["list"]`, `style: { maxWidth: "32rem" }`, `count: 3`, `open: undefined`, `title: ""`, when `formatAttributes` runs, then it returns exactly these seven strings, in order: `side="start"`, `label={"Say \"hi\""}`, `arrow`, `modal={false}`, `defaultValue={["list"]}`, `style={{"maxWidth":"32rem"}}`, `count={3}` (strings quoted, or JSON in braces when they hold a quote or newline; `true` as a bare name; `false` as `{false}`; other values as JSON in braces; `undefined` and `""` omitted).
- AC3. Given the Dialog `ComponentDoc` from `manifest.generated.json`, when `ComponentPage` renders, then the `.g-playground .g-preview` element contains a button named "Delete project" from the composed tree, the `.g-playground .g-code code` text starts `<Dialog>\n  <DialogTrigger`, and after the `modal` checkbox is clicked (unchecking it) that text contains `<Dialog modal={false}>`.
- AC4. Given the Button `ComponentDoc`, when `ComponentPage` renders, then the `.g-playground .g-code code` text is exactly `<Button>Save changes</Button>` (the bare-root path for components without `playgroundJsx` keeps its output). Positive control: the same selector on the Dialog page (AC3) reads the composed snippet, so the observer sees the composed path when it is taken.
- AC5. Given `GALLERY_RULES.lazyChunks` extended with `"dialog.playground"`, when `make gallery-budget` runs, then it exits 0 (the playground file is its own chunk, loaded on demand). Positive control: with the original `component-page.tsx` (no playground glob), the same command exits 2 and prints `error: lazy chunk dialog.playground was not emitted` (observed on the pre-flight copy).

## Cases not decided here
- `false` for a prop whose default is `true` (e.g. `modal`): shown as `modal={false}` — AC2 decides it (the bare-root `formatJsx` drops `false`, which is correct only for props defaulting to false; the bare path keeps its current behaviour).
- A playground module missing for a component that has `playgroundJsx`: renders `<p>Playground not found.</p>` through `lazyExport`'s `missing` (T-0352's behaviour).

## Tests to write first
- AC1 — `replaces the props spread with the current attributes` in `apps/gallery/src/pages/playground-code.test.ts` (project `docs`, `make test FILTER=playground-code`) — `expect(composeSnippet(template, { modal: false, defaultOpen: true })).toBe("<Dialog modal={false} defaultOpen>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>")`; fails before because `./playground-code.ts` does not exist.
- AC1 — `drops the spread when no attribute is set` in the same file — `expect(composeSnippet(template, {})).toBe("<Dialog>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>")`; fails before for the same reason.
- AC2 — `formats each attribute value as JSX` in the same file — `toEqual` the seven strings of AC2; fails before because the module does not exist (today's inline logic in `formatJsx` would print `defaultValue={list}`).
- AC3 — `shows the composed preview and its code for Dialog` in `apps/gallery/src/pages/component-page.test.tsx` (`make test FILTER=component-page`) — `within(preview).findByRole("button", { name: "Delete project" })`, `startsWith("<Dialog>\n  <DialogTrigger")` is `true`, then after `userEvent.click(screen.getByLabelText("modal"))` `toContain("<Dialog modal={false}>")`; fails before with `Unable to find role="button" and name "Delete project"` (the bare root `Dialog` renders no trigger; observed).
- AC4 — `keeps the bare-root playground for Button` in the same file — `toBe("<Button>Save changes</Button>")`; regression guard: passes before and after, and fails only if the refactor breaks the bare-root path.
- AC5 — `make gallery-budget` with `"dialog.playground"` added: exits 2 with `error: lazy chunk dialog.playground was not emitted` before the `component-page.tsx` change (observed), 0 after.

## Provides
- `apps/gallery/src/pages/playground-code.ts`:
  - `export function formatAttributes(values: Record<string, unknown>): string[]`
  - `export function formatJsx(name: string, values: Record<string, unknown>, children: string | undefined): string` (moved from `component-page.tsx`; keeps its output for the bare-root path, dropping `false`)
  - `export function composeSnippet(template: string, values: Record<string, unknown>): string`
- `apps/gallery/src/pages/component-page.test.tsx` gains `function renderPage(slug: string)` that renders `<ThemeProvider><ComponentPage component={componentDoc(slug)} previewWidth="100%" /></ThemeProvider>` and returns the `render` result (T-0261 and T-0362 add their tests with it).
- `ComponentPage` renders `<slug>.playground.tsx`'s `Playground` export with `{ ...component.playground.props, ...changed }` when `component.playgroundJsx` is set (AC3).
- `GALLERY_RULES.lazyChunks` includes `"dialog.playground"` (AC5).

## Relies on
- T-0360 — `ComponentDoc.playgroundJsx?: string`, the `Playground` export shape of `<slug>.playground.tsx`, and `dialog.playground.tsx` with `playground: {}` in `dialog.meta.ts`, whose trigger is the "Delete project" `DialogTrigger` that AC3 queries.
- T-0352 — `lazyExport<P extends object>(key: string, load: () => Promise<Record<string, unknown>>, name: string, missing: ComponentType<P>): LazyExoticComponent<ComponentType<P>>` from `apps/gallery/src/lazy-export.ts`; `apps/gallery/src/pages/component-page.test.tsx` with `componentDoc(slug)`, `FIND_TIMEOUT_MS` and `TEST_TIMEOUT_MS`; `GALLERY_RULES.lazyChunks` ending with `"line-chart.examples",`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: no hot path; AC5 proves the playground file stays out of the first load.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json`, already imported by `component-page.test.tsx`, for the Dialog and Button docs.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: T-0352 (`findExample` and the examples glob in `component-page.tsx`, and its tests). Pre-flighted 2026-11-30 on a scratch copy of main with wave 7 (T-0352, T-0370, T-0371, T-0432) applied, together with T-0353 and T-0433: Build notes 2–6 applied verbatim; `make test FILTER=playground-code` (3) and `FILTER=component-page` (5) passed, AC3's before state observed on the original `component-page.tsx`; `make typecheck`, `make test` (142 files, 2543 tests) and `make gallery-budget` passed, and AC5's positive control was observed; Biome reported nothing on the new and edited files. Defects fixed from the earlier draft: `component-page.test.tsx` already exists (T-0352) with `componentDoc`, timeouts and a `ThemeProvider` wrapper, so the task adds to it instead of creating it; the `scrollIntoView`/`ResizeObserver` stubs were dropped (`tools/test-setup.ts` provides inert ones); the T-0261 conditional was removed (T-0261 depends on this task, so this one lands first); AC3's `startsWith("<Dialog")` also held before (bare root prints `<Dialog />`) and now names `<Dialog>\n  <DialogTrigger`; the AC5 browser check became the `gallery-budget` lazy-chunk check. Shared file: `tools/gallery-budget.ts` is also edited by T-0353 (renames two `lazyChunks` entries, extends `forbiddenInInitial`, lowers `initialJs`); this task only inserts one line after `"line-chart.examples",`; `git merge-file` merged both cleanly. Executor: sonnet.

## Build notes
1. Open `apps/gallery/src/pages/component-page.tsx` (`findExample`, `controlFor`, `parseDefault`, `formatJsx`, `Playground`), `apps/gallery/src/pages/component-page.test.tsx`, `apps/gallery/src/lazy-export.ts`, `apps/gallery/src/ui.tsx` (`CodeBlock` renders `.g-code` with `<pre><code>`), `packages/styles/src/components/dialog/dialog.playground.tsx` and `tools/gallery-budget.ts`.
2. Create `apps/gallery/src/pages/playground-code.test.ts`:
   ```ts
   import { describe, expect, it } from "vitest";
   import { composeSnippet, formatAttributes } from "./playground-code.ts";

   const template = "<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>";

   describe("playground code", () => {
     it("replaces the props spread with the current attributes", () => {
       expect(composeSnippet(template, { modal: false, defaultOpen: true })).toBe(
         "<Dialog modal={false} defaultOpen>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>",
       );
     });

     it("drops the spread when no attribute is set", () => {
       expect(composeSnippet(template, {})).toBe(
         "<Dialog>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>",
       );
     });

     it("formats each attribute value as JSX", () => {
       expect(
         formatAttributes({
           side: "start",
           label: 'Say "hi"',
           arrow: true,
           modal: false,
           defaultValue: ["list"],
           style: { maxWidth: "32rem" },
           count: 3,
           open: undefined,
           title: "",
         }),
       ).toEqual([
         'side="start"',
         'label={"Say \\"hi\\""}',
         "arrow",
         "modal={false}",
         'defaultValue={["list"]}',
         'style={{"maxWidth":"32rem"}}',
         "count={3}",
       ]);
     });
   });
   ```
   Then create `apps/gallery/src/pages/playground-code.ts`:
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

   /** The bare root with its changed props; `false` is dropped, as the root's default. */
   export function formatJsx(
     name: string,
     values: Record<string, unknown>,
     children: string | undefined,
   ): string {
     const kept = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== false));
     const open = [name, ...formatAttributes(kept)].join(" ");
     return children ? `<${open}>${children}</${name}>` : `<${open} />`;
   }

   /** A playground file's JSX with its `{...props}` spread replaced by the current attributes. */
   export function composeSnippet(template: string, values: Record<string, unknown>): string {
     const attributes = formatAttributes(values);
     return template.replace(" {...props}", attributes.length > 0 ? ` ${attributes.join(" ")}` : "");
   }
   ```
3. `apps/gallery/src/pages/component-page.tsx`:
   - Add `type ReactNode,` to the `react` import (after `type LazyExoticComponent,`), and `import { composeSnippet, formatJsx } from "./playground-code.ts";` after the `../ui.tsx` import. Delete the local `function formatJsx(…) { … }`.
   - Directly after `findExample` (before `type Control =`), add:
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
   - In `Playground`, replace `if (!Root || !component.playground) return null;` with `if (!component.playground) return null;` followed by `const initial = component.playground.props ?? {};`. After `const children = component.playground.children;` add:
     ```tsx
     let preview: ReactNode;
     let code: string;
     if (component.playgroundJsx) {
       const Composed = composedPlayground(component.slug);
       preview = (
         <Suspense fallback={<p className="g-meta">Loading playground…</p>}>
           <Composed {...initial} {...changed} />
         </Suspense>
       );
       code = composeSnippet(component.playgroundJsx, { ...initial, ...changed });
     } else {
       if (!Root) return null;
       preview = createElement(Root, { ...initial, ...changed }, children);
       code = formatJsx(component.name, changed, children);
     }
     ```
     Inside `<ErrorBoundary key={JSON.stringify(changed)}>` replace the `createElement(Root, …)` expression with `{preview}`, and the final `<CodeBlock code={formatJsx(component.name, changed, children)} label="JSX" />` with `<CodeBlock code={code} label="JSX" />`. Every `useState` call stays above the first `return`.
4. `apps/gallery/src/pages/component-page.test.tsx`:
   - Add `import { userEvent } from "@testing-library/user-event";` after the `@testing-library/react` import.
   - Directly after `function componentDoc(…) { … }`, add:
     ```tsx
     function renderPage(slug: string) {
       return render(
         <ThemeProvider>
           <ComponentPage component={componentDoc(slug)} previewWidth="100%" />
         </ThemeProvider>,
       );
     }
     ```
   - Append at the end of the file:
     ```tsx
     describe("component page playground", () => {
       it(
         "shows the composed preview and its code for Dialog",
         async () => {
           const { container } = renderPage("dialog");
           const preview = container.querySelector(".g-playground .g-preview") as HTMLElement;
           await within(preview).findByRole(
             "button",
             { name: "Delete project" },
             { timeout: FIND_TIMEOUT_MS },
           );
           const code = container.querySelector(".g-playground .g-code code") as HTMLElement;
           expect(code.textContent?.startsWith("<Dialog>\n  <DialogTrigger")).toBe(true);
           await userEvent.click(screen.getByLabelText("modal"));
           expect(code.textContent).toContain("<Dialog modal={false}>");
         },
         TEST_TIMEOUT_MS,
       );

       it("keeps the bare-root playground for Button", () => {
         const { container } = renderPage("button");
         expect(container.querySelector(".g-playground .g-code code")?.textContent).toBe(
           "<Button>Save changes</Button>",
         );
       });
     });
     ```
     (The Confirmation example on the same page also has a "Delete project" button, hence `within(preview)`.)
5. `tools/gallery-budget.ts`: in `GALLERY_RULES.lazyChunks`, insert `"dialog.playground",` on its own line directly after `"line-chart.examples",`. Change nothing else in the file.
6. Gates: `make fmt`, `make typecheck`, `make test`, `make gallery-budget`, `make lint` (Trunk needs an unsandboxed run).
7. Commit message: `feat: render composed playgrounds on gallery component pages`.

## Evidence
- Built by a Sonnet builder from this specification, commit 3cb0e5c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2546 passed. `make test-react18`: 2546 passed. `make gallery-budget`: 147,958 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
