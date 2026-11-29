---
id: D-003
title: Which visual direction becomes the default look?
type: decision
state: answered
answer: "The owner picked a theme in the Theme picker on 2026-11-29: warm paper neutrals, ink accent with hue-195 selection, Inter Tight (heading 700, tight tracking, uppercase labels), radius 0.375rem, density 0.8, raised cards. It becomes the library default; the presets ship as optional themes."
who: user
blocks: [T-0010]
---

## Question
Which Style lab direction should be promoted into the library's default tokens and component variables?

## Options
- The owner picks a theme in the Theme picker (A/B rounds over real components) or one of four
  restrained presets: Precise, Editorial, Instrument, Warm.
- Rejected by the owner on 2026-11-29: Forge, Aurora glass, Emberglass, Machined, Neo-brutal pop
  (too loud: gradients, glow, glass, novelty display fonts).

## Recommendation
The library ships a neutral base plus the four presets, since many apps with different needs use it;
the picker's result becomes the JPlimack brand theme.

## What it blocks
T-0010
