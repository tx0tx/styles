---
id: T-0012
title: Add Playwright visual regression for the gallery
kind: feature
state: draft
size: M
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: [T-0010]
awaits: []
lanes: []
touches: [apps/gallery, Makefile, .github/workflows/ci.yml]
reuses: []
relates_to: []
derived_from: ""
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
A make target compares gallery screenshots in light, dark and forced colours and fails on unintended change.
