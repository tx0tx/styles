---
id: T-0029
title: Make card border, shadow and fill themeable tokens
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
touches: [packages/styles/src/components/card, packages/styles/src/tokens]
reuses: []
relates_to: []
derived_from: "theme picker build, 2026-11-29: lab-overrides.css"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
A theme can choose hairline, flat or soft elevation through createTheme without component overrides.

## Evidence
- Character token layer and contrast fixes, 2026-11-29: `NON_TEXT_CONTRAST_PAIRS` and the new token tests in `packages/styles/src/theme/theme.test.tsx`; make test (1865), test-consumers, pack-check and lint passed before commit.
