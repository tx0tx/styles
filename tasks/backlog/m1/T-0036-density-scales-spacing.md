---
id: T-0036
title: Let density scale padding and row spacing
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/tokens, packages/styles/src/components]
reuses: []
relates_to: []
derived_from: "theme picker build, 2026-11-29"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Changing density changes control heights and component padding and row spacing together.

## Evidence
- Character token layer, 2026-11-29: `font-numeric` and the density-scaled `inset-*` tokens in `packages/styles/src/tokens/definitions.ts`; make test (1865), test-consumers, pack-check and lint passed before commit.
