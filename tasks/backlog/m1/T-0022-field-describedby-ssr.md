---
id: T-0022
title: Link field hints and errors in server-rendered HTML
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/field, packages/styles/manifest.generated.json]
reuses: []
profile: ""
relates_to: []
derived_from: "E-003 outcome: every component renders on the server; grooming probe 2026-11-29: renderToString of Field examples WithError and WithLibraryControls emits no aria-describedby"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
A server-rendered Field's control carries `aria-describedby` for its hint and error before hydration.

## Out of scope
- A `FieldHint` or `FieldError` rendered inside a custom component (for example `<MyHint />` that returns a `FieldHint`): the server cannot see through it; it keeps today's behaviour, linked after hydration by the existing effect registration (AC5). Documented in the meta a11y notes.
- Controls that do not read Field (Combobox, MultiSelect) — see T-0250's out-of-scope note.
- Changing any public prop, export or id format of Field.

## Acceptance criteria
- AC1. Given `<Field invalid>` whose render-prop child renders `FieldLabel`, `<Input {...control} />`, `FieldHint` and `FieldError` (the `WithError` example), when it is rendered with `renderToString`, then the `<input>` in the HTML has `aria-describedby="<field id>-hint <field id>-error"`, and elements with exactly those two ids exist in the same HTML.
- AC2. Given a Field with plain children `FieldLabel`, `<NumberInput />` and `FieldHint` (a library control that reads Field itself), when it is rendered with `renderToString`, then the number input carries `aria-describedby="<field id>-hint"`.
- AC3. Given a Field with no `FieldHint`, and a `FieldError` while the Field is valid, when it is rendered with `renderToString`, then the control has no `aria-describedby` attribute. Positive control: AC1 — the same parse-and-query observer finds the attribute when hint and error are rendered.
- AC4. Given the server HTML of AC1 placed in a container, when `hydrateRoot` hydrates the same element into it, then neither `console.error` nor `onRecoverableError` is called. Positive control: in a second container in the same test, hydrating the AC1 HTML with the same element rendered with `invalid={false}` makes `console.error` or `onRecoverableError` be called at least once (React 19 reports the missing error paragraph through `onRecoverableError`, React 18 through `console.error`; the assertion accepts either).
- AC5. Given a Field whose `FieldHint` is returned by a custom component (`function Hint() { return <FieldHint>Letters only.</FieldHint>; }`), when it is rendered on the client, then after effects the control's `aria-describedby` contains `<field id>-hint` (today's registration still works).

## Cases not decided here
- `FieldError` with no children inside a `Form` that has an error for the Field's `name`: covered by the same visibility rule as AC1 (`hasErrorContent(children ?? formError)`); the Form path is exercised by the existing `form` tests, not a new criterion.
- `FieldError` whose children are `null`, `false` or `""`: `""` counts as content (as today's `visible` check does), `null`/`false`/`undefined` do not — one shared predicate, so server and client agree.
- Nested `Field` inside a Field, or `ClearFieldContext`: the scan does not descend into them (they are components, not host elements), so their parts never link to the outer control — same as today.
- Several `FieldHint`s in one Field: all share one id today (`${baseId}-hint`); unchanged, not decided here.

## Tests to write first
All in `packages/styles/src/components/field/field.test.tsx`, inside the existing `describe("Field")`, project `styles`, run with `make test FILTER=field`. Server HTML is parsed with `const doc = new DOMParser().parseFromString(renderToString(element), "text/html");`. Write AC1 first.
- AC1 — "links the hint and the error in the server-rendered HTML" — element `<WithError />` (imported from `./field.examples.tsx`); `const input = doc.querySelector("input");` asserts `input?.getAttribute("aria-describedby")` is `` `${input?.id}-hint ${input?.id}-error` `` and that `doc.getElementById(input?.id + "-hint")` and `doc.getElementById(input?.id + "-error")` are both not `null`. Fails before because the attribute is `null` (probe: `renderToString(<WithError />)` emits an `<input>` with `id="_R_0_"` and no `aria-describedby`).
- AC2 — "links the hint of a library control on the server" — element `<WithLibraryControls />`; `const hint = Array.from(doc.querySelectorAll("p")).find((p) => p.textContent === "Between 1 and 500.");` then `const control = doc.getElementById(hint?.id.replace(/-hint$/, "") ?? "");` asserts `control?.getAttribute("aria-describedby")` is `hint?.id` (a string ending `-hint`). Fails before because the attribute is `null` (probe: `WithLibraryControls` emits no `aria-describedby` on the NumberInput).
- AC3 — "omits aria-describedby on the server when there is nothing to describe" — two elements rendered separately: `<Field>{(control) => (<><FieldLabel>Username</FieldLabel><Input {...control} /></>)}</Field>` and the same with `<FieldError>Already taken.</FieldError>` added and no `invalid`; for each asserts `doc.querySelector("input")?.hasAttribute("aria-describedby")` is `false`. Regression guard: it passes before the work (no attribute is ever rendered on the server); its positive control is AC1's same observer, which fails before. It fails after the work only if the scan over-reports (for example counts a `FieldError` while valid).
- AC4 — "hydrates the server HTML without a mismatch" — inline `function Username({ invalid }: { invalid: boolean })` with the same markup as `WithError` but `<Field invalid={invalid}>`. `const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});` and `const onRecoverableError = vi.fn();`. Half one: hydrate `renderToString(<Username invalid />)` with `<Username invalid />`; asserts `consoleError` and `onRecoverableError` each `not.toHaveBeenCalled()`. Half two (positive control, second container, after `consoleError.mockClear()` and `onRecoverableError.mockClear()`): hydrate HTML freshly parsed from `renderToString(<Username invalid />)` (not the first half's document, whose nodes were moved) with `<Username invalid={false} />`; asserts `consoleError.mock.calls.length + onRecoverableError.mock.calls.length` is greater than `0`. Regression guard: both halves pass before the work (neither side renders the attribute today); it fails after the work if the scan's result differs between the server and the first client render (for example one that reads registration state).
- AC5 — "still links a hint rendered by a custom component after mounting" — inline `function Hint() { return <FieldHint>Letters only.</FieldHint>; }` inside `<Field>{(control) => (<><FieldLabel>Username</FieldLabel><Input {...control} /><Hint /></>)}</Field>`, rendered with `render`; asserts `screen.getByRole("textbox", { name: "Username" })` has `toHaveAccessibleDescription("Letters only.")`. Regression guard: passes before the work; it fails after the work only if the effect registration is removed while adding the scan.

## Provides
- Field's control wiring (`FieldControlProps["aria-describedby"]`, `useFieldControlProps()`, `useFieldBinding()`) is correct in the first render, on the server and the client (AC1, AC2, AC3, AC4).
- A module-private `hasErrorContent(content: ReactNode): boolean` in `field.tsx` used by both `FieldError` and the scan, so their rules cannot drift.

## Relies on
- None: no task dependency. Uses `renderToString` (`react-dom/server`) and `hydrateRoot` (`react-dom/client`), both available on React 18 and 19.

## Contract
None: no prop, export, id or class changes. Rendered output changes: the server HTML now includes `aria-describedby` on Field controls where the client already added it after hydration.

## Measurement
- Benchmark: render cost. The scan walks Field's own element tree once per render (and calls a render-prop child a second time only when the scan finds a part that registration has not reported yet: in practice on the server and on the first client render). Budget: no measurable change in `make test` time (provisional: no benchmark harness exists for render cost).
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
- The existing examples `WithError` and `WithLibraryControls` from `field.examples.tsx` (AC1, AC2).
- Inline fixtures in `field.test.tsx` for AC3 (no hint; valid with `FieldError`), AC4 (`function Username({ invalid }: { invalid: boolean })` with the same markup as `WithError` but `invalid` passed through, so the server and client trees can be made to differ for the positive control) and AC5 (custom `Hint` component).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `packages/styles/src/components/field/field.tsx` (whole file), `field.test.tsx`, `field.examples.tsx`, `field.meta.ts`.
2. Write the tests first. New imports in `field.test.tsx`: `act` added to the `@testing-library/react` import (its `act` works on React 18 and 19), `vi` added to the `vitest` import, `import { hydrateRoot } from "react-dom/client";`, `import { renderToString } from "react-dom/server";`, `import { WithError, WithLibraryControls } from "./field.examples.tsx";`. Parse server HTML with `new DOMParser().parseFromString(html, "text/html")` (never `innerHTML`, contract rule 13). For AC4, each half parses its own document from a fresh `renderToString(<Username invalid />)` (appending moves the nodes out of a parsed document, so one parse cannot feed both halves; the second half would then hydrate an empty container and its positive control would pass for the wrong reason): `const doc = new DOMParser().parseFromString(renderToString(<Username invalid />), "text/html"); const container = document.createElement("div"); document.body.append(container); container.append(...Array.from(doc.body.childNodes));`, then `let root: Root | undefined; await act(async () => { root = hydrateRoot(container, element, { onRecoverableError }); });` (`import type { Root } from "react-dom/client";`), and at the end `act(() => { root?.unmount(); }); container.remove();`. Run `make test FILTER=field` and see AC1 and AC2 fail.
3. Implement in `field.tsx`:
   - Add `Children`, `Fragment` and `isValidElement` to the existing `react` import.
   - Above `FieldError`, add `function hasErrorContent(content: ReactNode): boolean { return content !== undefined && content !== null && content !== false; }` and in `FieldError` replace the `visible` expression with `field?.invalid === true && hasErrorContent(content)`.
   - At the end of the file (it references `FieldHint` and `FieldError`, and is only called at render time):
     ```tsx
     /** Finds the hint and visible error placed in a Field's own tree, so the first render can link them. */
     function findParts(
       node: ReactNode,
       invalid: boolean,
       formError: string | undefined,
       found: Record<FieldPart, boolean>,
     ): void {
       Children.forEach(node, (child) => {
         if (!isValidElement<{ children?: ReactNode }>(child)) return;
         if (child.type === FieldHint) {
           found.hint = true;
         } else if (child.type === FieldError) {
           found.error ||= invalid && hasErrorContent(child.props.children ?? formError);
         } else if (typeof child.type === "string" || child.type === Fragment) {
           findParts(child.props.children, invalid, formError, found);
         }
       });
     }
     ```
   - In `Field`, replace the `describedBy` computation with:
     ```tsx
     const registeredDescribedBy = [rendered.hint && hintId, rendered.error && errorId]
       .filter(Boolean)
       .join(" ");
     const provisionalControl: FieldControlProps = {
       id: baseId,
       ...(registeredDescribedBy ? { "aria-describedby": registeredDescribedBy } : {}),
       invalid,
       disabled,
       required,
     };
     const provisional = typeof children === "function" ? children(provisionalControl) : children;
     const found: Record<FieldPart, boolean> = { hint: false, error: false };
     findParts(provisional, invalid, formError, found);
     const describedBy = [
       (rendered.hint || found.hint) && hintId,
       (rendered.error || found.error) && errorId,
     ]
       .filter(Boolean)
       .join(" ");
     ```
     The context `useMemo` stays as it is (it already reads `describedBy`). Replace the rendered children expression with
     `{typeof children === "function" && describedBy !== registeredDescribedBy ? children(controlProps(context)) : provisional}`.
   - Keep `register` and `useRegisterPart` unchanged (AC5).
4. Add an a11y note to `field.meta.ts`: "FieldHint and FieldError placed directly in the Field (or inside plain elements and fragments) are linked in the server-rendered HTML. One returned by your own component is linked after hydration."
5. Gates: `make generate`, `make typecheck`, `make test`, `make test-react18` (unsandboxed; React 18 reports attribute mismatches with a different message, so the tests assert only that `console.error` was or was not called, not its text), `make test-consumers` (unsandboxed; the Next.js fixtures server-render Field). The two unsandboxed runs need the owner's approval at the permission prompt; if it is refused, report each as "not run: unsandboxed run not approved" and do not mark the task done.
6. Pitfalls: Field is already `"use client"`; React 18 support means no `use()`; the render-prop function may be called twice per render — it must stay pure (document nothing new; it already is in every example). No sleeps.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
