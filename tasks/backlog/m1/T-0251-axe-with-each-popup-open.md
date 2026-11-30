---
id: T-0251
title: Run axe on every example with each click-opened popup open
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: [T-0250, T-0311]
awaits: []
lanes: []
touches: [tools/popups.ts, packages/styles/src/popups.test.tsx, packages/styles/src/manifest.test.tsx, CLAUDE.md, .claude/skills/new-component/references/contract.md]
reuses: []
profile: ""
relates_to: [T-0201, T-0252]
derived_from: "E-003 proven-when: axe suites pass including open popups"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0250, T-0311]
---

## Outcome
The generated suite fails when any example's menu, listbox, dialog, drawer or disclosure has an axe violation while it is open.

## Out of scope
- Popups that open on hover, focus, right-click or from a button with no `aria-haspopup` (Tooltip, HoverCard, ContextMenu, Toast, CommandPalette, Lightbox `Controlled`) — T-0252.
- Colour contrast and `region`, which `axeViolations` disables everywhere (jsdom has no layout) — unchanged.
- Visual screenshots of open popups — not part of the visual suite: T-0201 captures each example at rest.
- Opening nested triggers that only exist inside an open popup (submenus) — not covered; see "Cases not decided here".

## Acceptance criteria
- AC1. Given a container holding `<button aria-haspopup="menu">Menu</button>`, `<button aria-expanded="false">Details</button>`, `<button aria-haspopup="menu" disabled>Disabled</button>`, `<button aria-haspopup="listbox" aria-expanded="true">Open</button>` and `<div role="treeitem" aria-expanded="false">Folder</div>`, when `popupTriggers(container)` is called, then it returns exactly `[Menu, Details]`, in document order.
- AC2. Given a `Popover` whose content holds an `<input>` with no label, when `openPopup(user, trigger)` resolves, then `axeViolations(document.body)` includes an entry starting with `"label:"`.
- AC3. Given the same `Popover` closed, when `axeViolations(container)` runs (what the generated suite checks today), then it returns `[]`. Positive control: AC2 — the same fixture and the same `axeViolations` observer report the violation once the popup is open.
- AC4. Given a `<button aria-haspopup="menu" aria-expanded="false">Broken</button>` that opens nothing, when `openPopup(user, trigger)` is awaited, then it rejects with an error whose message contains `Broken did not open`.
- AC5. Given `make test`, when the generated suite runs, then each example with N popup triggers has N tests named `passes axe with popup <i> of <N> open` (for example `Dialog > example Sizes > passes axe with popup 3 of 3 open`), every one passes, and examples with no trigger get no such test.

## Cases not decided here
- A trigger already open at rest (`aria-expanded="true"`): excluded by AC1. Its popup is already inside the container the existing axe test scans, or inside `document.body` for a portalled popup; no example renders one open today (checked in grooming).
- Triggers that only exist inside an open popup (Menu `WithSubmenu`, Menubar submenus): decided here as not opened. Opening them needs a second level of opening; the grooming probe found no violations in first-level menus, and ContextMenu's submenu is excluded by T-0252 too.
- A disabled trigger marked by an attribute other than `disabled`, `aria-disabled="true"` or `data-disabled`: the generated test rejects with AC4's message, naming it; the fix is to add that attribute to `SKIPPED_SELECTOR` in `tools/popups.ts`. No example has one today.
- An example whose triggers differ between the collection-time render and the test-time render (count changes): the test fails with "expected popup <i> to exist"; that is a real bug in the example, fixed there.

## Tests to write first
- AC1 — "finds enabled, closed popup triggers in document order" — `packages/styles/src/popups.test.tsx` (new), vitest project `styles` — renders the five-element fixture and asserts `expect(popupTriggers(container)).toEqual([first, second])`, where `first` and `second` are `getByRole("button", { name: "Menu" })` and `getByRole("button", { name: "Details" })` — fails until implemented because `tools/popups.ts` does not exist (import error).
- AC2 — "reports a violation inside an open popover" — same file — asserts `expect((await axeViolations(document.body)).some((v) => v.startsWith("label:"))).toBe(true)` after `await openPopup(user, trigger)` — fails until implemented because `openPopup` does not exist; afterwards it would fail if `openPopup` resolved before the popup mounted.
- AC3 — "does not see the violation while the popover is closed" — same file — asserts `expect(await axeViolations(container)).toEqual([])` on the same fixture with nothing clicked. Control, not new behaviour: it cannot run until `tools/popups.ts` exists (shared import) and then passes at once; it documents the gap the new pass closes, and AC2 is its positive control.
- AC4 — "rejects when a trigger never opens" — same file — asserts `await expect(openPopup(user, trigger)).rejects.toThrow("Broken did not open")` — fails until implemented because `openPopup` does not exist.
- AC5 — the generated `passes axe with popup <i> of <N> open` tests in `packages/styles/src/manifest.test.tsx` — each asserts `expect(await axeViolations(document.body)).toEqual([])` — fail until implemented because the tests do not exist. To prove the pass bites, temporarily revert T-0250's change to the Combobox `Invalid` example locally and see `Combobox > example Invalid > passes axe with popup 1 of 1 open` fail with a `label:` violation, then restore it (build notes step 6).

## Provides
- `tools/popups.ts`:
  - `export const POPUP_TRIGGER_SELECTOR = '[aria-haspopup]:not([aria-haspopup="false"]), button[aria-expanded="false"]'`
  - `export function popupTriggers(root: ParentNode): HTMLElement[]` — enabled, closed triggers in document order (AC1).
  - `export async function openPopup(user: UserEvent, trigger: HTMLElement): Promise<void>` — clicks, then waits until the trigger's `aria-expanded` is `"true"`, or, for a trigger without `aria-expanded`, until a `[role="dialog"], [role="alertdialog"]` element exists; otherwise rejects with "<name> did not open", where the name is the trigger's `aria-label`, else its trimmed text, else its lower-case tag name (AC2, AC4).
- Generated tests `passes axe with popup <i> of <N> open` for every example (AC5).
- Corrected guidance in `CLAUDE.md` (Gotchas) and `contract.md` (Extra rules): click-opened popups are now checked by the generated suite.

## Relies on
- T-0250 — the Combobox `Invalid` example passes axe with its list open; without it AC5 fails on that example (probe result).
- T-0311 — ordering only: it rewrote the `*.examples.tsx` files the generated pass renders (lucide icons, public names only, checked by its `tools/manifest.ts` guard); AC5 runs against those versions.
- `axeViolations(container: Element): Promise<string[]>` from `tools/axe.ts` (exists).
- `Popover`, `PopoverTrigger`, `PopoverContent` from `packages/styles/src/components/popover/popover.tsx` (exist).

## Contract
None: test tooling only; no public export, prop, token, class or CSS variable changes.

## Measurement
- Benchmark: suite time, the `Duration` line `make test` prints. The before figure is recorded by build notes step 1. The grooming probe opened all 103 triggers across the examples (and re-ran axe on every example at rest) in about 15 s on the owner's machine with jsdom; budget: `make test` grows by at most 20 s (provisional: measured once, not in CI).
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
- Inline in `popups.test.tsx` (exact JSX in build notes step 2): the five-element trigger fixture (AC1), a `Popover` with an unlabelled `<input>` (AC2, AC3), a dead `aria-haspopup` button (AC4).
- Every existing `*.examples.tsx` (AC5), via the manifest as today.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flight 2026-11-29 against the tree after wave 2 (6206121): `manifest.test.tsx` has the shape step 4
edits (first import `import { render } from "@testing-library/react";`, `exampleComponent`,
`describe.each(component.examples)("example $name", …)` with the test "renders on the client without
accessibility violations", the five-line header comment), plus T-0311's icon test and `LUCIDE_SLUGS`
block, which step 4 leaves alone. The `CLAUDE.md` Gotchas sentence step 5 replaces and `contract.md`'s
last Extra rule ("Popups render outside the example container, …") are present; the Combobox
`Invalid` example carries `aria-labelledby="combobox-invalid-label"` (T-0250, done). In a copy of the
tree, steps 2–4 applied verbatim typecheck (`packages/styles` and `tools` tsconfigs); `popups.test.tsx`
passes 4/4; the generated suite (`vitest run --project styles manifest`) passes 1478/1478, of which 98
are new `passes axe with popup <i> of <N> open` tests, in 18.8 s for that file; and step 6 (removing
the Combobox `aria-labelledby`) makes `Combobox > example Invalid > passes axe with popup 1 of 1 open`
fail with a `label:` entry.

## Build notes
1. Read `packages/styles/src/manifest.test.tsx` (whole file), `tools/axe.ts`, `packages/styles/src/components/popover/popover.tsx` and `popover.examples.tsx` (for `Popover` usage), and `tasks/lessons.md`. Run `make test` once and write down the `Duration` it prints: that is the before figure for Measurement.
2. Write `packages/styles/src/popups.test.tsx` first:
   ```tsx
   import { render, screen } from "@testing-library/react";
   import { userEvent } from "@testing-library/user-event";
   import { describe, expect, it } from "vitest";
   import { axeViolations } from "../../../tools/axe.ts";
   import { openPopup, popupTriggers } from "../../../tools/popups.ts";
   import { Popover, PopoverContent, PopoverTrigger } from "./components/popover/popover.tsx";

   function UnlabelledInputPopover() {
     return (
       <Popover>
         <PopoverTrigger>Rename</PopoverTrigger>
         <PopoverContent>
           <input />
         </PopoverContent>
       </Popover>
     );
   }

   describe("popup triggers", () => {
     it("finds enabled, closed popup triggers in document order", () => {
       const { container } = render(
         <div>
           <button type="button" aria-haspopup="menu">Menu</button>
           <button type="button" aria-expanded="false">Details</button>
           <button type="button" aria-haspopup="menu" disabled>Disabled</button>
           <button type="button" aria-haspopup="listbox" aria-expanded="true">Open</button>
           <div role="treeitem" aria-expanded="false" aria-selected="false" tabIndex={-1}>
             Folder
           </div>
         </div>,
       );
       expect(popupTriggers(container)).toEqual([
         screen.getByRole("button", { name: "Menu" }),
         screen.getByRole("button", { name: "Details" }),
       ]);
     });
   });
   ```
   Then add these three tests inside the same `describe`, after the first one:
   ```tsx
     it("reports a violation inside an open popover", async () => {
       const user = userEvent.setup();
       render(<UnlabelledInputPopover />);
       await openPopup(user, screen.getByRole("button", { name: "Rename" }));
       expect((await axeViolations(document.body)).some((v) => v.startsWith("label:"))).toBe(true);
     });

     it("does not see the violation while the popover is closed", async () => {
       const { container } = render(<UnlabelledInputPopover />);
       expect(await axeViolations(container)).toEqual([]);
     });

     it("rejects when a trigger never opens", async () => {
       const user = userEvent.setup();
       render(
         <button type="button" aria-haspopup="menu" aria-expanded="false">
           Broken
         </button>,
       );
       await expect(openPopup(user, screen.getByRole("button", { name: "Broken" }))).rejects.toThrow(
         "Broken did not open",
       );
     });
   ```
   Run `make test FILTER=popups` and watch it fail on the missing module.
3. Create `tools/popups.ts` with exactly this content:
   ```ts
   import { waitFor } from "@testing-library/react";
   import type { UserEvent } from "@testing-library/user-event";

   /** Elements that open a popup or disclosure when clicked. */
   export const POPUP_TRIGGER_SELECTOR =
     '[aria-haspopup]:not([aria-haspopup="false"]), button[aria-expanded="false"]';
   // Already open, or unable to open: clicking them proves nothing.
   const SKIPPED_SELECTOR =
     ':disabled, [aria-disabled="true"], [data-disabled], [aria-expanded="true"]';
   const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';

   /** Enabled, closed popup triggers under `root`, in document order. */
   export function popupTriggers(root: ParentNode): HTMLElement[] {
     return Array.from(root.querySelectorAll<HTMLElement>(POPUP_TRIGGER_SELECTOR)).filter(
       (element) => !element.matches(SKIPPED_SELECTOR),
     );
   }

   function triggerName(trigger: HTMLElement): string {
     return (
       trigger.getAttribute("aria-label") ||
       trigger.textContent?.trim() ||
       trigger.tagName.toLowerCase()
     );
   }

   // Base UI Select sets aria-expanded a moment after its portal mounts, so wait on the
   // trigger's own state rather than on something appearing in the body.
   function isOpen(trigger: HTMLElement): boolean {
     const expanded = trigger.getAttribute("aria-expanded");
     if (expanded !== null) return expanded === "true";
     return document.querySelector(DIALOG_SELECTOR) !== null;
   }

   /** Clicks a trigger and resolves once its popup is open; rejects naming the trigger otherwise. */
   export async function openPopup(user: UserEvent, trigger: HTMLElement): Promise<void> {
     await user.click(trigger);
     await waitFor(() => {
       if (!isOpen(trigger)) throw new Error(`${triggerName(trigger)} did not open`);
     });
   }
   ```
   `waitFor` keeps its default 1000 ms timeout and rejects with the last error thrown, so the message reaches AC4. Run `make test FILTER=popups` until all four pass.
4. In `packages/styles/src/manifest.test.tsx`:
   - change the first import to `import { cleanup, render } from "@testing-library/react";`, add `import { userEvent } from "@testing-library/user-event";` on the line directly after it, and add `import { openPopup, popupTriggers } from "../../../tools/popups.ts";` on the line directly after `import { axeViolations } from "../../../tools/axe.ts";`;
   - add this module-level function below `exampleComponent`:
     ```tsx
     function countPopups(Example: ComponentType): number {
       const { container } = render(<Example />);
       const count = popupTriggers(container).length;
       cleanup();
       return count;
     }
     ```
   - inside `describe.each(component.examples)("example $name", …)`, after the existing "renders on the client without accessibility violations" test, add:
     ```tsx
     const popupCount = countPopups(Example);
     for (let index = 0; index < popupCount; index++) {
       it(`passes axe with popup ${index + 1} of ${popupCount} open`, async () => {
         const user = userEvent.setup();
         const { container } = render(<Example />);
         const trigger = popupTriggers(container)[index];
         if (!trigger) throw new Error(`expected popup ${index + 1} to exist`);
         await openPopup(user, trigger);
         expect(await axeViolations(document.body)).toEqual([]);
       });
     }
     ```
   - replace the header comment (the first five lines of the file) with:
     ```tsx
     /**
      * Generated suites: every example of every component must render on the
      * client, render on the server, pass axe, and pass axe with each popup open.
      * Adding a component folder adds its examples here automatically.
      */
     ```
   Every other block in the file stays as it is (today that is the `"imports no internal icon from the package"` test and the `LUCIDE_SLUGS` block added by T-0311).
5. Update the docs that state the old gap:
   - In `CLAUDE.md` (Gotchas), in the bullet that starts "jsdom lacks", replace only the sentence "Open popups are invisible to the generated axe suite: test them in behaviour tests." with "The generated suite opens every element with `aria-haspopup` or a closed `button[aria-expanded]` and runs axe on the whole document; popups that open on hover, focus or right-click still need a behaviour test." Leave the bullet's other sentences as they are.
   - In `.claude/skills/new-component/references/contract.md` (Extra rules) replace the last bullet ("Popups render outside the example container, …") with: "The generated suite opens every `aria-haspopup` element and closed `button[aria-expanded]` and runs axe on the whole document. For a popup that opens on hover, focus or right-click, write a behaviour test that opens it and asserts `axeViolations(document.body)` is empty, and test its roles and labels as before." `.claude/skills/` is write-protected by the command sandbox, so this edit needs the owner's approval prompt; if it is refused, leave the file unchanged and put the exact replacement text in the report.
6. Prove the pass bites (AC5): in `combobox.examples.tsx`, remove `aria-labelledby="combobox-invalid-label"` from the `Invalid` example, run `make test FILTER=manifest`, confirm `Combobox > example Invalid > passes axe with popup 1 of 1 open` fails with an entry starting `label:`, then restore the line and confirm it passes.
7. Gates: `make generate`, `make typecheck` (also type-checks `tools/` through `tools/tsconfig.json`), `make test`, then `make test-react18`. `make test-react18` reinstalls dependencies and needs an unsandboxed run; if that run is not approved, report it as not run. Report the `make test` `Duration` before (step 1) and after.
8. Pitfalls: never skip a failing example (invariant: fix it); no sleeps; `restoreMocks` is on globally; `make test FILTER=` filters file names, so `FILTER=manifest` runs the whole generated suite.

## Evidence
- Built by a Sonnet builder from this specification, commit ff1f9cd, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2386 passed. `make test-react18`: 2386 passed.
- `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http ok. `make agent-verify-check`: pass. `make test-e2e`: 4 passed. `make generate-check`: pass.
- The independent review of this wave was stopped at the owner's request before it reported.
