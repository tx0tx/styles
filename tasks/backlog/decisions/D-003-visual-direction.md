---
id: D-003
title: Which visual direction becomes the default look?
type: decision
state: open
answer: ""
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
