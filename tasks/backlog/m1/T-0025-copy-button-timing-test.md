---
id: T-0025
title: Make the CopyButton idle-state test independent of timing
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
touches: [packages/styles/src/components/copy-button/copy-button.test.tsx]
reuses: []
profile: ""
relates_to: []
derived_from: "lint-fix run 2026-11-29: copy-button.test.tsx 'returns to the idle label after the duration' failed once under full-suite load"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
The CopyButton idle-state test passes on every run regardless of machine load.

## Out of scope
- `useClipboard`'s own "returns to idle after the duration" test (`hooks/use-clipboard.test.ts`, 20 ms with `waitFor`): it only waits for idle, which eventually holds however slow the machine is, so it cannot flake the same way. Not changed.
- Any change to `useClipboard` or `CopyButton` code.

## Acceptance criteria
- AC1. Given `setTimeout`/`clearTimeout` are faked and the clipboard write resolves, when the CopyButton (default `duration`, 2000 ms) is clicked and the copy settles, then the button is named "Copied" after 1999 ms of fake time, and after 1 more ms it is named "Copy" and the status region is empty.

## Cases not decided here
None: the test covers the only timing boundary (just before and at `duration`); the failed state uses the same timer (`show()` in `use-clipboard.ts`) and is not timing-tested here or today.

## Tests to write first
- AC1 — "returns to the idle label exactly when the duration ends" — `packages/styles/src/components/copy-button/copy-button.test.tsx`, project `styles`, `make test FILTER=copy-button`, replacing "returns to the idle label after the duration". Asserts, in order: the button named `"Copied"` is in the document after the copy settles; still named `"Copied"` after `DEFAULT_COPIED_DURATION_MS - 1` (1999) ms of fake time; named `"Copy"` after 1 more ms; and `screen.getByRole("status").textContent` is `""`. Root cause of the flake it replaces: with `SHORT_DURATION_MS = 30`, a loaded machine can spend more than 30 ms between the click resolving and `findByRole("button", { name: "Copied" })` first looking, so the "Copied" state has already ended and `findByRole` times out. How it fails before (Build notes 3): with 50 ms of real time inserted after the click, the old test fails (`findByRole` cannot find "Copied") and the new one passes, because its clock only moves when the test advances it. CopyButton itself is correct, so the new test without the insertion passes on its first run; the delayed run is the proof that it removes the flake.

## Provides
- A deterministic CopyButton timing test; no other task relies on it.

## Relies on
- None: no task dependency. Uses `DEFAULT_COPIED_DURATION_MS` (2000) from `packages/styles/src/hooks/use-clipboard.ts`.

## Contract
None: test only.

## Measurement
- Benchmark: None: test only.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the existing `stubClipboard` helper in the same file.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `copy-button.test.tsx`, `copy-button.tsx` and `hooks/use-clipboard.ts` (`show()` sets the timer after `await navigator.clipboard.writeText`).
2. Add this test directly after the old "returns to the idle label after the duration" (step 3 deletes the old one):
   ```tsx
   it("returns to the idle label exactly when the duration ends", async () => {
     // Only the timers: React's act() and the clipboard promise must keep running for real.
     vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
     let written: Promise<void> = Promise.resolve();
     stubClipboard(() => {
       written = Promise.resolve();
       return written;
     });
     render(<CopyButton value="x" />);
     // userEvent and findBy* wait on a real setTimeout(0) inside Testing Library, which never fires under
     // faked timers, so this test clicks with fireEvent. useClipboard awaited `written` first, so by the
     // time this await resumes it has already set the copied status.
     fireEvent.click(screen.getByRole("button", { name: "Copy" }));
     await act(async () => {
       await written;
     });
     expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
     act(() => {
       vi.advanceTimersByTime(DEFAULT_COPIED_DURATION_MS - 1);
     });
     expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
     act(() => {
       vi.advanceTimersByTime(1);
     });
     expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
     expect(screen.getByRole("status").textContent).toBe("");
   });
   ```
   Add `vi.useRealTimers();` as the last statement of the existing `afterEach` in the `describe`. Import `act` and `fireEvent` from `@testing-library/react` and `DEFAULT_COPIED_DURATION_MS` from `../../hooks/use-clipboard.ts`; `SHORT_DURATION_MS` is deleted with the old test in step 3. (Grooming read `@testing-library/react@16.3.3`'s `asyncWrapper`: it awaits `setTimeout(resolve, 0)` and only advances fake timers when a global `jest` exists, which vitest does not define — so `userEvent` would hang here.)
3. Reproduce the flake, then revert. Both insertions are temporary and stand in for a loaded machine:
   - in the old test, right after its `await userEvent.click(...)`, insert
     `await new Promise((resolve) => setTimeout(resolve, 50));` (a real 50 ms wait, longer than its
     30 ms duration, so the idle timer fires first);
   - in the new test, right after its `await act(...)`, insert
     `const end = performance.now() + 50; while (performance.now() < end) {}` (50 ms of real time
     that uses no timer, since `setTimeout` is faked there).
   Run `make test FILTER=copy-button`. Expected: the old test fails on its
   `findByRole("button", { name: "Copied" })`, the new one passes. Record that output, then delete both
   insertions, the old test and the `SHORT_DURATION_MS` constant.
4. Prove determinism: run `make test FILTER=copy-button` five times in a row, and once `make test` for the whole suite; all pass. Report the run count.
5. Gates: `make generate`, `make typecheck`, `make test`, `make test-react18` (unsandboxed; it needs the owner's approval at the permission prompt; if refused, report it as "not run: unsandboxed run not approved" and do not mark the task done).
6. Pitfalls: the contract allows no sleeps or real timers in tests; fake timers are allowed. One behaviour per test.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
