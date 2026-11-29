---
id: T-0002
title: Make every CI job pass on GitHub
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-001
decomposed_from: ""
implements: []
depends_on: [T-0001]
awaits: []
lanes: []
touches: [.github/workflows, Makefile]
reuses: []
relates_to: []
derived_from: ""
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Every CI matrix job and the gallery build pass on the pushed branch.

## Evidence
- CI run 46289706675 on c99ca40: lint, generate-check, typecheck, test, test-react18, pack-check, mcp-inspect, test-consumers and gallery-build all succeeded, 2026-11-29.
