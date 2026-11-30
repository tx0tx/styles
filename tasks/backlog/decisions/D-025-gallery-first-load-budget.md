---
id: D-025
title: Keep the gallery's first-load budget as a measured ratchet, or set a fixed target?
type: decision
state: answered
answer: "Ratchet: each split task sets the budget to its measurement rounded up to the next 10 kB plus 10 kB. Technical ruling by the groomer, 2026-11-29."
who: user
blocks: []
---

## Question
Should `make gallery-budget` keep its initial-JavaScript budget at "last measurement rounded up to the next 10 kB, plus 10 kB", or hold a fixed target such as 250 kB gzipped that later work must fit?

## Options
- A. Ratchet (what T-0437, T-0438 and T-0351 to T-0353 already do). Each split task lowers the budget to just above what it measured; any growth beyond 10 kB fails CI until someone raises it on purpose in a commit. Costs nothing now; the figure is always evidence-based; it never says what "good" is.
- B. Fixed target, e.g. 250 kB gzipped initial JS and 60 kB initial CSS, set once the splits land. Gives a goal to design against (a reason to keep heavy features lazy); if the measured first load after T-0353 is above the target, it needs follow-up work to get under it before the check can be switched on.
- C. Both: a ratchet for CI plus a target written in the Makefile help text as the aim. Slightly more to maintain; no extra enforcement.

## Recommendation
A. Today's single chunk is 878_063 bytes gzipped (measured 2026-11-29 from the current `apps/gallery/dist`), so there is no measurement yet of what the split shell weighs; a fixed number now would be a guess. The ratchet guards against regressions from day one and the first real figure arrives with T-0351. Revisit after T-0353 lands, when the shell's size is known.

## What it blocks
Nothing directly; T-0437, T-0438, T-0351, T-0352 and T-0353 proceed with the ratchet. Under B, a follow-up task would be added to bring the first load under the chosen target, and T-0437's constants would be changed to it.
