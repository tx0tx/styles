---
id: T-0011
title: Ship the direction's typefaces as font entry points
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: [T-0010]
awaits: []
lanes: []
touches: [tools/css-build.ts, packages/styles/package.json]
reuses: []
relates_to: []
derived_from: ""
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Apps import the chosen display and body faces from @jplimack/styles/fonts/*.css.

## Evidence
- commit 002ecd7 ships `@jplimack/styles/fonts/inter-tight.css`; released as 0.2.0, 2026-11-29.
