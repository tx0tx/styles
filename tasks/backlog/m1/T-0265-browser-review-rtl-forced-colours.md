---
id: T-0265
title: Find the components that break in a real browser in right-to-left or forced colours
kind: spike
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: T-0024
implements: []
depends_on: [T-0261, T-0262, T-0263, T-0264]
awaits: []
lanes: []
touches: [tasks/backlog/m1]
reuses: []
profile: ""
relates_to: [T-0201, T-0251]
derived_from: "draft T-0024: every component is known to work, or has a filed bug, in right-to-left layout and Windows high-contrast mode; T-0115, T-0116 and T-0117 record charts and media as not yet checked in a browser, pointing here"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Every component is recorded as working, or has a filed bug task, in right-to-left layout and in forced colours, in light and dark.

## Out of scope
- Fixing what is found: each finding becomes its own bug task (this spike writes the task files, it does not change component code).
- Automated screenshot comparison in forced colours — T-0201.
- Problems the static guards already prevent (physical properties — T-0262; unmirrored chevrons — T-0263): not re-checked unless something looks wrong.

## Question
After T-0262, T-0263 and T-0264 land, which components render or behave incorrectly in Chromium in right-to-left layout, or with forced colours active, in either colour scheme?

## Time box
Half a day (size S). If the review is not finished in the box, file what was found, list the components not yet reviewed in the report, and stop.

## What settles it
A browser walk of every component page in the gallery (`make gallery`, http://localhost:5173/#/components/<slug> for each slug in the manifest), in Chromium:
- Right-to-left, as a real right-to-left app runs: top-bar select "Reading direction" set to "Right to left" (T-0261, which supplies `DirectionProvider` and `dir="rtl"` on each `.g-preview`) and `document.documentElement.dir = "rtl"` (so popups portalled to `body` are right-to-left too; the gallery chrome mirroring as well is expected, not a finding). For each example: layout mirrors (start/end padding, icon placement, alignment), nothing overflows the preview horizontally, interactive examples work (open each popup; Slider, RangeSlider, Carousel, Tabs, Menu, Pagination keyboard arrows follow the reading direction), and popup text is right-aligned.
- Forced colours: `forced-colors: active` emulation (chrome-devtools MCP `emulate` with `forcedColors: "active"`; by hand, DevTools → More tools → Rendering), once with the gallery in light and once in dark (build notes step 2). For each example: every state that is otherwise shown only by background or shadow (selected, checked, pressed, highlighted, current, today, in-range, progress fill, switch thumb, slider track/range, chart series) is still distinguishable; focus rings are visible; no text disappears; icons still show (`currentColor`).
- Charts and media (T-0116, T-0117 notes): also checked in light and dark without emulation, as the browser check those tasks deferred here.

## Acceptance criteria
- AC1. Given the review, when it ends, then a `## Findings` section appended to this task file (`tasks/backlog/m1/T-0265-browser-review-rtl-forced-colours.md`) holds a table with one row per component in `packages/styles/manifest.generated.json` with one of: "works (RTL, forced colours, light, dark)", or the ids of the bug tasks filed for it, or "not reviewed (time box)".
- AC2. Given a finding, when it is filed, then it is a task file in `tasks/backlog/m1/` with the next free id (`ls tasks/backlog/*/`, lesson in `tasks/lessons.md`), `kind: bug`, `state: draft`, `part_of: E-003`, `derived_from: "T-0265 browser review <YYYY-MM-DD>"`, an Outcome naming the component, the mode (RTL or forced colours, light or dark) and what is wrong, every section of the task format (copy the section headings and front-matter keys of `T-0263-mirror-directional-icons.md`, a bug task this spike depends on) with Readiness reading "Filed by the T-0265 review; not yet groomed.", and `~/go/bin/charlotte-backlog check` prints no line naming the new id other than "draft, but Readiness says every item holds".

## Cases not decided here
- Firefox and Safari: not reviewed (Chromium only; forced-colours emulation is a Chromium DevTools feature). Windows High Contrast on real Windows: not available on the owner's macOS machine; Chromium emulation is the accepted stand-in for this spike.

## Tests to write first
- AC1 — no code test (a spike); the check: the count of table rows under `## Findings` (lines starting with `| ` after the header and separator rows) equals the output of `jq '.components | length' packages/styles/manifest.generated.json` (141 on 2026-11-29), and every row's first cell is a manifest component `name`. Fails before because the section does not exist.
- AC2 — no code test (a spike); the check: for each new id, `~/go/bin/charlotte-backlog check 2>&1 | grep -F '<new id>' | grep -v 'draft, but Readiness says every item holds'` prints nothing, and `ls tasks/backlog/*/ | grep -c '<new id>'` prints `1`. Fails before because no bug task exists.

## Provides
- Filed bug tasks for every problem found; the per-component `## Findings` table in this task file.

## Relies on
- T-0261 — the top-bar select named "Reading direction" with option "Right to left", which wraps every `.g-preview` on a component page in `DirectionProvider` and sets `dir="rtl"` on it.
- T-0262 — `packages/styles/src/logical-properties.test.ts` passing: component CSS uses logical properties except `PHYSICAL_BY_DESIGN` (so RTL findings are real, not already known).
- T-0263 — `packages/styles/src/rtl-icons.test.ts` passing: Pagination, Breadcrumbs and SidebarToggle chevrons mirror under `:dir(rtl)`.
- T-0264 — Carousel passes `direction: useDirection()` to `useEmblaCarousel`.

## Contract
None: no code changes.

## Measurement
- Benchmark: None: a review.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the gallery's existing examples.

## Readiness
All Definition of Ready items hold. Exemplar: none (first browser review spike).

## Build notes
1. Read `.claude/skills/new-component/references/contract.md` rules 6, 8 and 18 (focus, forced colours, logical properties) and `tasks/lessons.md`.
2. Run `make gallery` (it builds first). Use Chromium through the chrome-devtools MCP tools: `navigate_page` to each route, `evaluate_script` with `() => { document.documentElement.dir = "rtl"; }` for the RTL passes, `emulate` with `forcedColors: "active"` for the forced-colours passes and with `forcedColors: "none"` for the RTL passes, and `take_screenshot` for evidence. Set the colour scheme with the gallery's top-bar theme toggle, not emulation: click it until `evaluate_script` with `() => document.documentElement.getAttribute("data-theme")` returns `"light"` (or `"dark"`) for that pass.
3. Walk the sidebar in order. Keep a table: component, RTL light, RTL dark, forced light, forced dark, notes.
4. File one bug task per distinct problem (one component, one mode can share a task if it is one cause). Do not fix anything.
5. The owner's visual bar: no gradients, glow or glass were added by fixes; character comes from structure and typography — note anything that looks off-brand separately from correctness bugs.
6. Write the table into `## Findings` at the end of this task file (columns: component, RTL light, RTL dark, forced light, forced dark, bug ids or notes). Report: the filed task ids and what was not reviewed.
