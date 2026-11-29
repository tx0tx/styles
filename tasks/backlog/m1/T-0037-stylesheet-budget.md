---
id: T-0037
title: Bring the bundled stylesheet back under budget with headroom
kind: chore
state: draft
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
touches: [packages/styles/src/components, tools/css-build.ts, tools/pack-check.ts]
reuses: []
relates_to: [T-0006]
derived_from: "make pack-check on 2026-11-29: styles.css at 36,544 of 40,000 bytes gzipped after the character tokens"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
The bundled stylesheet has at least 20% headroom under its gzip budget, so components can keep being added.
