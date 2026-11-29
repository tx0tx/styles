---
id: T-0001
title: Run CI on GitHub for the first time
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-001
decomposed_from: ""
implements: []
depends_on: []
awaits: [D-001]
lanes: []
touches: [.github/workflows]
reuses: []
relates_to: []
derived_from: "conversation 2026-11-28: proposed order step 1"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
CI runs every matrix job on a pushed branch and the results are visible.

## Evidence
- Pushed `main` to github.com/jplimack/styles on 2026-11-29 (c99ca40); CI run 46289706675 ran every matrix job on Ubicloud runners.
