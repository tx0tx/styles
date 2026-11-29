---
id: T-0004
title: Publish the first version from CI
kind: chore
state: done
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

## Evidence
- Merged release PR #1 (53631e6) on 2026-11-29; release run 46291437699 succeeded (release-please and publish jobs); GitHub releases styles-v0.1.0 and styles-mcp-v0.1.0.
