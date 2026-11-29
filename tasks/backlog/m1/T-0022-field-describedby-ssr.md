---
id: T-0022
title: Link field hints and errors in server-rendered HTML
kind: bug
state: draft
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
touches: [packages/styles/src/components/field]
reuses: []
relates_to: []
derived_from: ""
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Server-rendered fields carry aria-describedby for their hint and error before hydration.
