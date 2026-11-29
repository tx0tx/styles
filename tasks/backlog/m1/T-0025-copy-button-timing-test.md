---
id: T-0025
title: Make the CopyButton idle-state test independent of timing
kind: bug
state: draft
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
touches: [packages/styles/src/components/copy-button]
reuses: []
relates_to: []
derived_from: "lint-fix run 2026-11-29: copy-button.test.tsx 'returns to the idle label after the duration' failed once under full-suite load"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
The CopyButton idle-state test passes on every run regardless of machine load.
