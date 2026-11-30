---
id: T-0021
title: Announce tooltip text to screen readers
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
touches: [packages/styles/src/components/tooltip, packages/styles/manifest.generated.json]
reuses: []
profile: ""
relates_to: [T-0252]
derived_from: "ADR-0002 consequence: Base UI 1.9 links no tooltip text through aria-describedby, so the library must add it"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
A focused tooltip trigger announces its tooltip text through `aria-describedby` while the tooltip is open.

## Out of scope
- A description that exists while the tooltip is closed (a hidden copy of the text): not built. The trigger is described only while the tooltip is shown, the pattern Radix and the WAI-ARIA tooltip pattern use; keyboard focus opens the tooltip immediately, so a focused trigger is described.
- HoverCard and Popover, which are dialogs with their own labelling, not descriptions.
- Running axe on open tooltips in every example — T-0252.

## Acceptance criteria
- AC1. Given an uncontrolled `Tooltip` with `<TooltipTrigger aria-label="Archive">` and `<TooltipContent>Archive conversation</TooltipContent>`, when the trigger receives keyboard focus and the tooltip opens, then the trigger's accessible description is "Archive conversation".
- AC2. Given the same tooltip, when it has not been opened, and again after Escape closes it, then the trigger has no `aria-describedby` attribute. Positive control: the same test asserts the attribute is present between the two (after focus), using the same `trigger.getAttribute("aria-describedby")` observer.
- AC3. Given a trigger with its own `aria-describedby="archive-hint"` (an element with that id exists), when the tooltip opens, then the trigger's `aria-describedby` is `"archive-hint <popup id>"` (caller's ids first, space separated), and after it closes it is `"archive-hint"` again.
- AC4. Given `<TooltipContent id="archive-tip">`, when the tooltip opens, then the popup's `id` is `archive-tip` and the trigger's `aria-describedby` is `archive-tip`.
- AC5. Given an open tooltip, when its popup is queried, then it has `role="tooltip"`.

## Cases not decided here
- Controlled `open={true}` from first render: covered by the same code path (`useControllableState`), and by AC1's observer once T-0252's per-example tests run; no separate criterion.
- `disabled` tooltip: never opens, so never describes — follows from AC2.
- Two `TooltipTrigger`s inside one `Tooltip` (Base UI supports detached triggers through handles; this library's `Tooltip` does not expose handles): each trigger rendered inside the same `Tooltip` gets the same description while open. Not tested; no example does it.
- Server rendering with `defaultOpen`: the trigger's server HTML already carries `aria-describedby` with the `useId()` id, while the popup mounts only on the client (Base UI's portal), so the reference points at nothing until hydration; hydration matches because both sides compute the same `isOpen` and the same `useId()`. No example uses `defaultOpen` or `open` (checked 2026-11-29), so the generated suites never see it; axe on open tooltips is T-0252's.

## Tests to write first
All in `packages/styles/src/components/tooltip/tooltip.test.tsx`, inside the existing `describe("Tooltip")`, project `styles`, run with `make test FILTER=tooltip`. Each opens the tooltip as the existing tests do: `await userEvent.tab();` then `await screen.findByText("Archive conversation");`. `trigger` is `screen.getByRole("button", { name: "Archive" })`. Write AC1 first.
- AC1 — "describes its trigger with the tooltip text while open" — renders `<Fixture />`; asserts `expect(trigger).toHaveAccessibleDescription("Archive conversation")`. Fails before because the description is `""` (Base UI sets no `aria-describedby`; verified in `node_modules/@base-ui/react/tooltip/popup/TooltipPopup.js` and `trigger/TooltipTrigger.js`, which set no role and no describedby).
- AC2 — "describes its trigger only while the tooltip is shown" — renders `<Fixture />`; asserts `trigger.getAttribute("aria-describedby")` is `null` before the tab, equals `screen.getByText("Archive conversation").id` (a non-empty string) after it, and, after `await userEvent.keyboard("{Escape}")` and `waitFor` the text to leave the document, is `null` again. Fails before because the middle assertion receives `null`.
- AC3 — "keeps the trigger's own description and adds the tooltip's" — renders `<p id="archive-hint">Archived items stay searchable.</p>` beside a `Tooltip` whose trigger has `aria-describedby="archive-hint"`; asserts the attribute is `` `archive-hint ${screen.getByText("Archive conversation").id}` `` while open and `"archive-hint"` after Escape closes it. Fails before because the attribute while open is `"archive-hint"`.
- AC4 — "links a TooltipContent that has its own id" — renders the fixture with `<TooltipContent id="archive-tip">`; asserts `screen.getByText("Archive conversation")` has `toHaveAttribute("id", "archive-tip")` and the trigger has `toHaveAttribute("aria-describedby", "archive-tip")`. Fails before because the trigger has no `aria-describedby`.
- AC5 — "gives the open tooltip the tooltip role" — renders `<Fixture />`; asserts `screen.getByRole("tooltip")` has `toHaveTextContent("Archive conversation")`. Fails before because no element has role `tooltip` (`getByRole` throws).

## Provides
- `Tooltip` wires `aria-describedby` on its `TooltipTrigger` to its `TooltipContent` popup while open (AC1, AC2, AC3, AC4).
- `TooltipContent` popup carries `role="tooltip"` (AC5) — T-0252 waits on this role.
- Updated `tooltip.meta.ts` a11y notes (served by the MCP server and gallery).

## Relies on
- `useControllableState<Value>(options: UseControllableStateOptions<Value>): [Value, SetControllableState<Value>]` from `packages/styles/src/hooks/use-controllable-state.ts` (exists).
- Base UI `Tooltip.Root` controlled props `open` and `onOpenChange(open, eventDetails)` (documented in `packages/styles/node_modules/@base-ui/react/docs/react/components/tooltip.md`, Root API table).

## Contract
No public API change: `TooltipProps`, `TooltipTriggerProps` and `TooltipContentProps` keep every prop with the same meaning. Rendered output changes: an open popup gains `role="tooltip"` and an `id`; an open trigger gains `aria-describedby`. Not breaking: no export, prop, class or CSS variable is renamed or removed. With the owner's go-ahead, commit as `fix(tooltip): describe the trigger with the tooltip text`; without it, leave the change uncommitted and say so in the report.

## Measurement
- Benchmark: None: a few lines in an existing client component.
- Size: `make pack-check` passes (the change adds a few hundred bytes to the main entry; whichever JS budgets exist when this lands must hold).
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline fixture components in `tooltip.test.tsx`, extending the existing `Fixture` (trigger `aria-label="Archive"`, content "Archive conversation"); AC3 renders `<p id="archive-hint">Archived items stay searchable.</p>` beside the tooltip.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `packages/styles/src/components/tooltip/tooltip.tsx`, `tooltip.test.tsx`, `tooltip.meta.ts`, the "Accessibility" and Root/Popup API sections of `packages/styles/node_modules/@base-ui/react/docs/react/components/tooltip.md`, and `hooks/use-controllable-state.ts`. Pattern for a context shared between parts: `CarouselContext` in `components/carousel/carousel.tsx`.
2. Write the five tests first; run `make test FILTER=tooltip`; see each fail for the reason above.
3. Implement in `tooltip.tsx` (the file is already `"use client"`):
   - A module-private context: `interface TooltipDescription { id: string; open: boolean; setContentId: (id: string | undefined) => void }`, `const TooltipDescriptionContext = createContext<TooltipDescription | null>(null);`.
   - `Tooltip`: `const generatedId = useId();` `const [contentId, setContentId] = useState<string | undefined>(undefined);` `const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen ?? false, onChange: onOpenChange });`. Render `BaseTooltip.Root` with `open={isOpen}` and `onOpenChange={(next) => setOpen(next)}` (remove the two conditional spreads for `open`/`defaultOpen`), keep `disabled`. Wrap it in the provider with a `useMemo` value `{ id: contentId ?? generatedId, open: isOpen, setContentId }`.
   - `TooltipTrigger` body:
     ```tsx
     const description = useContext(TooltipDescriptionContext);
     const describedBy = description?.open
       ? [props["aria-describedby"], description.id].filter(Boolean).join(" ")
       : props["aria-describedby"];
     return (
       <BaseTooltip.Trigger
         ref={ref}
         {...(props as object)}
         {...(describedBy !== undefined ? { "aria-describedby": describedBy } : {})}
       />
     );
     ```
   - `TooltipContent`: add `id` to the destructured props (before `...rest`), then
     ```tsx
     const description = useContext(TooltipDescriptionContext);
     const setContentId = description?.setContentId;
     useEffect(() => {
       if (id === undefined || setContentId === undefined) return undefined;
       setContentId(id);
       return () => setContentId(undefined);
     }, [id, setContentId]);
     ```
     The effect depends on the setter (a stable `useState` setter), not the context object, so it does not loop. Give `BaseTooltip.Popup` `id={id ?? description?.id}` and `role="tooltip"`, both written before `{...rest}` (as `className` is today). `id` is destructured, so `rest` no longer carries it.
   - Imports: `createContext`, `useContext`, `useEffect`, `useId`, `useMemo`, `useState` from `"react"` added to the existing import, and `import { useControllableState } from "../../hooks/use-controllable-state.ts";`.
4. Update `tooltip.meta.ts`: replace the a11y note "The tooltip text is visual only: Base UI does not link it to the trigger with aria-describedby, so screen readers do not read it. The trigger must have its own accessible name." with "While open, the tooltip is linked to its trigger with aria-describedby and has role=tooltip, so screen readers read it after the trigger's name. It is not announced while closed, so never put essential information in it, and the trigger must still have its own accessible name." Keep the other notes.
5. Gates: `make generate`, `make typecheck`, `make test`, `make test-react18` (unsandboxed; `useId` formats differ on React 18), `make pack-check`, `make test-consumers` (unsandboxed; proves the RSC-safe fixtures still build). The two unsandboxed runs need the owner's approval at the permission prompt; if it is refused, report each as "not run: unsandboxed run not approved" and do not mark the task done.
6. Browser check: `make gallery`, open http://localhost:5173/#/components/tooltip and tab to the "Archive" button in the `IconButton` example (its accessible name is "Archive conversation"). The tooltip bubble "Archive conversation (E)" appears above the button, as before (no layout or style change is expected). In light: the bubble is the near-black `--jp-color-fg` fill with near-white text. In dark (ThemeToggle in the top bar): the bubble is the near-white fill with near-black text. In either scheme, Chrome DevTools → Elements → Accessibility pane for the focused trigger shows Description "Archive conversation (E)" while the bubble shows and an empty Description after Escape.
7. Pitfalls (contract): `forwardRef`, no `use()`; no React-19-only APIs; components keep `useDefaults` on the part that already calls it (`TooltipContent`); no class-name concatenation for variants.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
