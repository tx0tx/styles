---
id: T-0027
title: Raise placeholder text to 4.5:1
kind: bug
state: done
size: XS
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
derived_from: "theme picker build, 2026-11-29: contrast measured in the browser (3.35:1 in light)"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Placeholder text (color-fg-subtle) meets 4.5:1 on field backgrounds in light and dark.

## Evidence
- Character token layer and contrast fixes, 2026-11-29: `NON_TEXT_CONTRAST_PAIRS` and the new token tests in `packages/styles/src/theme/theme.test.tsx`; make test (1865), test-consumers, pack-check and lint passed before commit.
