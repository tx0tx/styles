---
id: T-0004
title: Publish the first version from CI
kind: chore
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-001
decomposed_from: ""
implements: []
depends_on: [T-0003]
awaits: []
lanes: []
touches: [.github/workflows/release.yml, Makefile]
reuses: []
relates_to: []
derived_from: ""
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Merging the release PR publishes both packages to GitHub Packages from CI.
