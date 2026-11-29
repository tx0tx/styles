---
id: D-010
title: How should styles.css get its 20% headroom under the 40 kB budget?
type: decision
state: answered
answer: "A: move chart and marketing component CSS into charts.css and marketing.css (each with an unlayered twin), giving styles.css about 23% headroom. Ruled by the groomer under the owner's standing approval, 2026-11-29."
who: user
blocks: [T-0210, T-0211, T-0212]
---

## Question
Should chart and marketing component CSS move out of `styles.css` into their own published sheets, or should the `styles.css` budget be raised instead?

## Options
- A. **Split the sheets.** Chart-entry components (13, every meta with `entry`) ship in
  `@jplimack/styles/charts.css` and marketing components (11, category `marketing`) in
  `@jplimack/styles/marketing.css`, each with an unlayered twin. `styles.css` keeps everything else.
  Measured on 2026-11-29 by bundling the reduced entry with the build's own lightningcss settings:
  `styles.css` drops from 36,544 to 30,712 bytes gzipped (23% headroom under 40,000). It is a breaking
  change (`feat!:`): an app that renders a chart or marketing component must add one import. No app
  uses either today (frank, the first adopter, uses neither; the fixtures use neither). Unblocks
  T-0210, T-0211, T-0212 as written.
- B. **Raise the budget to 46,000 bytes.** One line in `tools/pack-check.ts` and AGENTS.md; no
  packaging change. Every app keeps downloading about 5.8 kB gzipped of rules for components it does
  not render. T-0210 to T-0212 are cancelled and replaced by one XS task that edits the two budget
  lines.
- C. **Split charts only.** Mirrors the JS entry points exactly (ADR-0003), but only saves about
  1.3 kB: `styles.css` stays near 35 kB, about 12% headroom, so the goal is missed. Would need a
  budget raise as well.

## Recommendation
A. It is the only option that meets the 20% goal without raising the budget, it follows the rule
ADR-0003 already applies to JavaScript (apps that do not use charts do not pay for them), and it costs
no current consumer anything because none renders those components. Breaking now, at 0.x with one
adopter, is cheaper than later.

## What it blocks
T-0210 (build and export the extra sheets), T-0211 (docs and MCP name the sheet each component needs),
T-0212 (remove those components from `styles.css`). Under B they are cancelled and one budget task
replaces them; under C, T-0210 to T-0212 are re-scoped to charts only and a budget raise is added.
