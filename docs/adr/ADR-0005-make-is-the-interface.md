---
id: ADR-0005
title: Make targets are the only interface for local work and CI
status: proposed
date: 2026-11-29
deciders: []
project: styles
repos: [styles]
governs: [Makefile, .github/workflows, renovate.json5, release-please-config.json, .trunk/trunk.yaml]
supersedes: []
superseded_by: []
builds_on: []
conflicts_with: []
relates_to: []
decided_in: []
constrains: []
implemented_by: []
enforced_by: []
review_by: ""
waivers: []
---

## Context

The owner asked for a Makefile with macros, dynamic help and a local tool directory, with CI calling the Makefile for portability, plus Renovate.

## Decision

Every build, check and release step is a `make` target with pinned tools installed into `./bin`; CI jobs run only `make <target>`; Renovate updates dependencies and the Makefile pins; release-please versions and releases.

## Alternatives considered

- Scripts in package.json called directly by CI — local and CI would drift.
- Further alternatives not recorded.

## Consequences

- A new check is added as a make target first, then to CI.
- GNU make 3.81 compatibility is required on macOS.

## Premises

- P1. macOS ships GNU make 3.81 — evidence: local `make --version`.

## Constraints

- C1. CI runs only make targets — unenforced (review).
- C2. Each tool version is pinned once — unenforced (Renovate keeps annotated pins current but does not detect a second pin).
