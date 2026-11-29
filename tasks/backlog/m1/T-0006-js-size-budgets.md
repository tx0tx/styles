---
id: T-0006
title: Add per-entry JavaScript size budgets
kind: chore
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-001
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [tools/pack-check.ts]
reuses: []
relates_to: []
derived_from: "interview 2026-11-29: budgets"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
pack-check fails when the main, charts or financial entry grows past its gzip budget.
