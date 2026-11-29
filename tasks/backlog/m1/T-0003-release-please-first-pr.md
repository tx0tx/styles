---
id: T-0003
title: Get a release PR from release-please
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-001
decomposed_from: ""
implements: []
depends_on: [T-0002]
awaits: []
lanes: []
touches: [release-please-config.json, .github/workflows/release.yml]
reuses: []
relates_to: []
derived_from: ""
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
Merging to main produces a release-please PR with linked versions for both packages.

## Evidence
- Release run 46289706751 opened PR #1 "chore: release main" with linked versions for styles and styles-mcp, after enabling "Allow GitHub Actions to create and approve pull requests", 2026-11-29. Initial version set to 0.1.0 in 4d2af72.
