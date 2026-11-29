---
id: T-0035
title: Add a numeric font token for figures
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/tokens]
reuses: []
relates_to: []
derived_from: "theme picker build, 2026-11-29"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
A theme can set the face used for stat values and table figures separately from body text.

## Evidence
- Character token layer, 2026-11-29: `font-numeric` and the density-scaled `inset-*` tokens in `packages/styles/src/tokens/definitions.ts`; make test (1865), test-consumers, pack-check and lint passed before commit.
