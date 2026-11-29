---
id: T-0028
title: Keep the focus ring at 3:1 on tinted surfaces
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
derived_from: "theme picker build, 2026-11-29: contrast measured in the browser (3.4:1 on white, below 3:1 on tinted pages)"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
The default focus ring meets 3:1 on every surface token, including tinted pages.

## Evidence
- Character token layer and contrast fixes, 2026-11-29: `NON_TEXT_CONTRAST_PAIRS` and the new token tests in `packages/styles/src/theme/theme.test.tsx`; make test (1865), test-consumers, pack-check and lint passed before commit.
