---
id: T-0250
title: Keep combobox-style examples labelled while their list is open
kind: bug
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/combobox, packages/styles/src/components/multi-select, packages/styles/manifest.generated.json]
reuses: []
profile: ""
relates_to: []
derived_from: "E-003; found by the S2 grooming probe of the decomposed draft (open every popup trigger, axe on document.body)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
A Combobox or MultiSelect labelled by a visible `<label>` keeps its accessible name while its list is open.

## Out of scope
- The generated "axe with each popup open" pass that finds this — T-0251 (it depends on this task so it lands green).
- Making Combobox or MultiSelect read `Field` (`useFieldBinding`) so `FieldLabel` labels them — not planned in this slice; Field's `labelId` would be the natural `aria-labelledby` source if it is wanted later.
- Changing Base UI's behaviour of hiding everything outside an open typeable combobox (`FloatingFocusManager` calls `markOthers(..., { ariaHidden: modal || isUntrappedTypeableCombobox })`): it is upstream and intended.

## Acceptance criteria
- AC1. Given the Combobox `Invalid` example (`<label htmlFor="combobox-invalid">Billing country</label>`, no placeholder), when its input is clicked and `aria-expanded` becomes `"true"`, then `axeViolations(document.body)` returns `[]`. (Today it returns `label` and `label-title-only` violations, because Base UI sets `aria-hidden="true"` on the `<label>` while the list is open.)
- AC2. Given the Combobox `Basic` example and the MultiSelect `Basic` example, when each input is clicked and its list opens, then the input's accessible name is the visible label text ("Country", "Labels"). (Today axe passes these two only because it accepts the placeholder as a fallback label; the computed name while open is empty.)
- AC3. Given `combobox.meta.ts` and `multi-select.meta.ts` (the source `make generate` copies into the manifest the MCP server serves), when their default export's `a11y[0]` is read, then it contains `aria-labelledby` and `htmlFor`, and equals the exact sentence in build notes step 4.

## Cases not decided here
- A Combobox inside `Field` with `FieldLabel`: decided here as unsupported, not as missing work. Combobox and MultiSelect do not call `useFieldBinding`, so `FieldLabel` does not name them; the AC3 note tells authors to use `aria-labelledby` or `aria-label` instead, and no example or caller uses Field with them.
- Examples already named by `aria-label` (Combobox `Controlled`, `Grouped`, `EmptyAndDisabledOptions`; MultiSelect `Controlled`, `CollapsedChips`, `TranslatedRemoveLabel`, `Grouped`): unaffected, `aria-label` is on the input itself, which Base UI never hides.

## Tests to write first
- AC1 — "keeps the Invalid example labelled while the list is open" — `packages/styles/src/components/combobox/combobox.test.tsx` (exists; add a new `describe("Combobox examples", …)` block), vitest project `styles` — asserts `expect(await axeViolations(document.body)).toEqual([])`; fails until the `Invalid` example uses `aria-labelledby` because the result holds two entries starting `label:` and `label-title-only:` (Base UI sets `aria-hidden="true"` on the `<label>` while the list is open).
- AC2 — "names the Basic example's input by its visible label while the list is open" — same `combobox.test.tsx` block for Combobox `Basic`, asserting `expect(input).toHaveAccessibleName("Country")`; and the same-named test in `packages/styles/src/components/multi-select/multi-select.test.tsx` (exists) for MultiSelect `Basic`, asserting `expect(input).toHaveAccessibleName("Labels")` — each fails until its example uses `aria-labelledby` because the computed name is `""` while the label is `aria-hidden` (grooming probe).
- AC3 — "tells agents to label the combobox with aria-labelledby" in `combobox.test.tsx` and "tells agents to label the control with aria-labelledby" in `multi-select.test.tsx` — each imports the default export of its `*.meta.ts` and asserts `expect(meta.a11y[0]).toBe(<the step 4 sentence for that file>)` — fails until the note changes because today's `a11y[0]` is the older sentence that starts "Needs a label: point a <label htmlFor> at the" and never mentions `aria-labelledby`.

## Provides
- Combobox examples `Basic` and `Invalid` and MultiSelect example `Basic` that keep their accessible name, and pass axe, with their list open (AC1, AC2) — the precondition T-0251 relies on.
- Updated first `a11y` note in `combobox.meta.ts` and `multi-select.meta.ts` (AC3), served to agents through the MCP server after `make generate`.

## Relies on
- None: no task dependency. Uses existing props `aria-labelledby` on `ComboboxProps` (`combobox.tsx:63`) and `MultiSelectProps` (`multi-select.tsx:75`), and `axeViolations(container: Element): Promise<string[]>` from `tools/axe.ts`.

## Contract
None: no prop, export, token, class or CSS variable changes. Example markup and meta text change only.

## Measurement
- Benchmark: None: example and documentation change only.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the tests render the existing examples from `combobox.examples.tsx` and `multi-select.examples.tsx`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `packages/styles/src/components/combobox/combobox.examples.tsx` (examples `Basic` lines 17-26 and `Invalid` lines 84-104), `packages/styles/src/components/multi-select/multi-select.examples.tsx` (`Basic`, lines 16-25), and the two existing test files `combobox.test.tsx` and `multi-select.test.tsx`.
2. Write the tests first. In `combobox.test.tsx`, change the first import line to `import { render, screen, waitFor } from "@testing-library/react";` and add, after the existing imports (keep them sorted):
   ```tsx
   import { axeViolations } from "../../../../../tools/axe.ts";
   import { Basic, Invalid } from "./combobox.examples.tsx";
   import meta from "./combobox.meta.ts";
   ```
   Then, below the existing `describe("Combobox", …)` block:
   ```tsx
   async function openList(): Promise<HTMLElement> {
     const input = screen.getByRole("combobox");
     await userEvent.click(input);
     await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "true"));
     return input;
   }

   describe("Combobox examples", () => {
     it("keeps the Invalid example labelled while the list is open", async () => {
       render(<Invalid />);
       await openList();
       expect(await axeViolations(document.body)).toEqual([]);
     });

     it("names the Basic example's input by its visible label while the list is open", async () => {
       render(<Basic />);
       const input = await openList();
       expect(input).toHaveAccessibleName("Country");
     });

     it("tells agents to label the combobox with aria-labelledby", () => {
       expect(meta.a11y[0]).toBe(COMBOBOX_LABEL_NOTE);
     });
   });
   ```
   where `COMBOBOX_LABEL_NOTE` is a module-level `const` holding the exact Combobox sentence from step 4. In `multi-select.test.tsx` do the same: add `waitFor` to the `@testing-library/react` import, import `{ Basic }` from `./multi-select.examples.tsx` and `meta` from `./multi-select.meta.ts`, copy `openList`, and add a `describe("MultiSelect examples", …)` block with "names the Basic example's input by its visible label while the list is open" (expects `"Labels"`) and "tells agents to label the control with aria-labelledby" (`MULTI_SELECT_LABEL_NOTE`, the MultiSelect sentence from step 4). Run `make test FILTER=combobox` and `make test FILTER=multi-select` and see AC1 and AC2 fail for the stated reason and AC3 fail on the old text.
3. Fix each example: give the `<label>` an `id` and pass that id as `aria-labelledby` to the control, keeping `htmlFor`/`id` so clicking the label still focuses the input. Ids: `combobox-country-label` (Combobox `Basic`), `combobox-invalid-label` (Combobox `Invalid`), `multi-select-labels-label` (MultiSelect `Basic`). The Combobox `Invalid` example becomes:
   ```tsx
   <label id="combobox-invalid-label" htmlFor="combobox-invalid" style={label}>
     Billing country
   </label>
   <Combobox
     id="combobox-invalid"
     aria-labelledby="combobox-invalid-label"
     items={countries}
     invalid
     aria-describedby="combobox-invalid-help"
   />
   ```
   The other two become (written as Biome formats them: the one-line forms would pass 100 columns):
   ```tsx
   <label id="combobox-country-label" htmlFor="combobox-country" style={label}>
     Country
   </label>
   <Combobox
     id="combobox-country"
     aria-labelledby="combobox-country-label"
     items={countries}
     placeholder="Search countries"
   />
   ```
   ```tsx
   <label id="multi-select-labels-label" htmlFor="multi-select-labels" style={label}>
     Labels
   </label>
   <MultiSelect
     id="multi-select-labels"
     aria-labelledby="multi-select-labels-label"
     items={labels}
     placeholder="Add labels"
   />
   ```
   Every other line of the three examples stays as it is. (Checked 2026-11-29 in a scratch copy: with these three edits, AC1 and both AC2 tests pass; without them all three fail as stated.)
4. Replace the first `a11y` entry in `combobox.meta.ts` with exactly:
   `"Needs a label: give the visible <label> an id and pass it as aria-labelledby (keep htmlFor so clicking the label focuses the input), or pass aria-label. Base UI hides everything outside the combobox from assistive technology while the list is open, so a label linked only by htmlFor loses its name then."`
   Replace the first `a11y` entry in `multi-select.meta.ts` with exactly:
   `"Needs a label: give the visible <label> an id and pass it as aria-labelledby (keep htmlFor so clicking the label focuses the input), or pass aria-label. Base UI hides everything outside the control from assistive technology while the list is open, so a label linked only by htmlFor loses its name then."`
5. Gates: `make generate`, `make typecheck`, `make test`. Lint is run by the owner (`make lint` needs an unsandboxed run).
6. Pitfalls: never edit `*.generated.*` files by hand (`make generate` copies the new notes into the manifest); examples stay prop-less `export function`s; no `biome-ignore` unless the rule fires. No visual change, so no browser check is needed.

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
