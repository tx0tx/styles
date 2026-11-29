---
id: T-0413
title: Fill the brand book's Motion page
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0410]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/motion-page.tsx, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Motion; data from jplimack.motion and the duration/ease tokens in SCALARS (packages/styles/src/tokens/definitions.ts)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A developer can see and replay every duration and easing token, and how reduced motion changes them, before using them.

## Out of scope
- New motion tokens or changing their values: token work belongs to E-002.
- Component-level animation docs: each component's meta.

## Acceptance criteria
- AC1. Given the Motion page with `jplimack`, when it renders, then it has `BrandSection`s with ids `motion-rules`, `motion-durations`, `motion-easing`, `motion-reduced`, in that order.
- AC2. Given the "Durations" section, when it renders, then its table has one row per `SCALARS` key starting `duration-` (`duration-fast`, `duration-normal`, `duration-slow`), each showing `--jp-<key>`, the token's `value` and `description`; the "Easing" table does the same for keys starting `ease-`.
- AC3. Given the page, when the "Play" button is pressed, then the demo region gets `data-played` and the button reads "Reset" with `aria-pressed="true"`; pressing it again removes `data-played` and restores "Play" with `aria-pressed="false"`.
- AC4. Given `make gallery` in light and in dark, when "Play" is pressed, then each demo dot travels its track using its row's duration (fast visibly quickest) and easing; with DevTools "Emulate CSS prefers-reduced-motion: reduce" the dots jump to the end instead (Build notes 9 lists what is seen in each scheme).

## Cases not decided here
- A theme that overrides `--jp-duration-*`: the demos read the live CSS variables, so they follow; the table shows the library default values from `SCALARS` (stated in the section description).

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`), in a new `describe("motion page")` that renders `<ThemeEditorProvider><BrandMotionPage brand={jplimack} /></ThemeEditorProvider>` (import the page from `./brand/motion-page.tsx`).
- AC1 — "orders the motion sections" (write this one first) — asserts `Array.from(container.querySelectorAll("section.jp-brand-section"), (section) => section.getAttribute("aria-labelledby"))` equals `["motion-rules", "motion-durations", "motion-easing", "motion-reduced"]` — fails before the work because T-0410's page has only `["motion-rules"]`.
- AC2 — "tables every duration and easing token" — with `SCALARS` from `@styles-src/tokens/definitions.ts`, for `prefix` of `"duration-"` (section `motion-durations`) and `"ease-"` (section `motion-easing`): asserts the section's `tbody tr` count equals `Object.keys(SCALARS).filter((name) => name.startsWith(prefix)).length` (3 and 2), and that row `i`'s `textContent` contains `--jp-${name}`, `SCALARS[name]?.value` and `SCALARS[name]?.description` for the `i`-th matching key — fails before the work because neither section exists (no rows).
- AC3 — "plays and resets the demo" — with `const user = userEvent.setup()` (named import `userEvent` from `@testing-library/user-event`): clicks `screen.getByRole("button", { name: "Play" })`, then asserts `container.querySelector(".g-motion-demo")?.hasAttribute("data-played")` is `true` and `screen.getByRole("button", { name: "Reset" }).getAttribute("aria-pressed")` equals `"true"`; clicks it again and asserts `hasAttribute("data-played")` is `false` and `screen.getByRole("button", { name: "Play" }).getAttribute("aria-pressed")` equals `"false"` — fails before the work because there is no "Play" button (`getByRole` throws).
- AC4 — browser check (Build notes 9), recorded in the report with what was seen in light and in dark.

## Provides
- The finished `BrandMotionPage` in `apps/gallery/src/pages/brand/motion-page.tsx`.
- Gallery CSS `.g-motion-demo`, `.g-motion-track`, `.g-motion-dot`.

## Relies on
- T-0410 — `BrandMotionPage` with `motion-rules`, and the route harness.
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page with one CSS transition.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`SCALARS` token definitions.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/pages/brand/motion-page.tsx` (T-0410), `packages/styles/src/tokens/definitions.ts` `SCALARS` (keys `duration-fast` 120ms, `duration-normal` 200ms, `duration-slow` 320ms, `ease-out`, `ease-in-out`), `packages/styles/src/base/` (the global reduced-motion rule) and an existing gallery table (`.g-table` in `brand-pages.tsx`'s contrast table).
2. Derive rows: `const DURATIONS = Object.entries(SCALARS).filter(([name]) => name.startsWith("duration-"));` and `EASINGS` likewise with `ease-`.
   Imports: `import { BrandSection, Button } from "@jplimack/styles";`, `import type { Brand } from "@jplimack/styles/brand";`, `import { withCustomProperties } from "@styles-src/internal/layout-style.ts";`, `import { SCALARS } from "@styles-src/tokens/definitions.ts";`, `import { useState } from "react";`, `import { PageHeader } from "../../ui.tsx";`.
3. State: `const [played, setPlayed] = useState(false);`. Button: `<Button size="sm" variant="outline" tone="neutral" aria-pressed={played} onClick={() => setPlayed((value) => !value)}>{played ? "Reset" : "Play"}</Button>`, the first child of the Durations section body, before its table.
4. Durations table columns: Token (`<code>--jp-{name}</code>`), Value, Use, Demo. Each row: `<tr key={name}><th scope="row"><code>--jp-{name}</code></th><td><code>{token.value}</code></td><td>{token.description}</td><td>{demo cell below}</td></tr>`, one per `[name, token]` of `DURATIONS`. Demo cell: `<div className="g-motion-track"><span className="g-motion-dot" style={withCustomProperties({ "--g-motion-duration": `var(--jp-${name})`, "--g-motion-ease": "var(--jp-ease-in-out)" }, undefined)} /></div>`. Easing table: same columns and row shape from `EASINGS`, each dot with `{ "--g-motion-duration": "var(--jp-duration-slow)", "--g-motion-ease": `var(--jp-${name})` }`. Table markup copies the contrast table: `<div className="g-table-wrap"><table className="g-table"><thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Use</th><th scope="col">Demo</th></tr></thead><tbody>{rows}</tbody></table></div>`. Wrap the Durations and Easing `BrandSection`s together in one `<div className="g-motion-demo" data-played={played ? "" : undefined}>`, with the Play button as the first child of the Durations section body, so one button drives both tables.
5. Reduced section (`motion-reduced`, title "Reduced motion"): a paragraph: "When someone asks for reduced motion, the library cuts every transition and animation of its components to 1 ms and plays infinite animations once. Apps do the same for their own motion. Design so that nothing depends on seeing the movement."
6. CSS: `.g-motion-track { position: relative; inline-size: 100%; min-inline-size: 8rem; block-size: var(--jp-space-4); border-radius: var(--jp-radius-full); background: var(--jp-color-bg-muted); }`, `.g-motion-dot { position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: var(--jp-space-4); block-size: var(--jp-space-4); border-radius: var(--jp-radius-full); background: var(--jp-color-fg); transition: inset-inline-start var(--g-motion-duration) var(--g-motion-ease); }`, `.g-motion-demo[data-played] .g-motion-dot { inset-inline-start: calc(100% - var(--jp-space-4)); }`, and `@media (prefers-reduced-motion: reduce) { .g-motion-dot { transition-duration: 1ms; } }` — required, because the library's global rule in `packages/styles/src/base/base.css` only matches `jp-` classes, not `g-` gallery classes.
7. Tests: as in "Tests to write first".
8. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
9. Browser check: `make gallery`, open http://localhost:5173/#/brand/motion and switch the scheme with the `ThemeToggle` in the gallery header. Light: each Demo cell is a pale grey pill track with a near-black dot at its start; press "Play" and every dot slides to the end, the `duration-fast` row's dot arriving first and `duration-slow`'s last, while the Easing rows move in the same time with visibly different acceleration; press "Reset" and they slide back. Dark: the same with dark tracks and off-white dots, still clearly visible. Then in DevTools Rendering set "Emulate CSS media feature prefers-reduced-motion" to `reduce`: pressing "Play" makes every dot appear at the end at once, in both schemes. Pitfall: transitioning `inset-inline-start` is fine for a demo of five dots; do not add `will-change`.
