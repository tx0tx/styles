---
id: T-0026
title: Raise the default control border to 3:1
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/tokens]
reuses: []
relates_to: []
derived_from: "theme picker build, 2026-11-29: contrast measured in the browser (neutral-400 is 2.3:1 on white)"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Default control borders (color-border-strong) meet the 3:1 non-text contrast WCAG requires, in light and dark.

## Evidence
- Character token layer and contrast fixes, 2026-11-29: `NON_TEXT_CONTRAST_PAIRS` and the new token tests in `packages/styles/src/theme/theme.test.tsx`; make test (1865), test-consumers, pack-check and lint passed before commit.
