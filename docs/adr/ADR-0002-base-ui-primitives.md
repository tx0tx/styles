---
id: ADR-0002
title: Build interactive components on Base UI primitives
status: proposed
date: 2026-11-29
deciders: []
project: styles
repos: [styles]
governs: [packages/styles/package.json#dependencies, packages/styles/src/components]
supersedes: []
superseded_by: []
builds_on: []
conflicts_with: []
relates_to: []
decided_in: []
constrains: []
implemented_by: []
enforced_by: ["make test-react18", "packages/styles/src/manifest.test.tsx"]
review_by: ""
waivers: []
---

## Context

Interactive components need correct keyboard, focus and ARIA behaviour on React 18 and 19, and must be styled entirely by the library.

## Decision

Behaviour and accessibility come from `@base-ui/react`, wrapped by library components that add classes, `data-*` variants and `useDefaults`.

## Alternatives considered

- Radix UI — kept as the named fallback in the plan; not chosen because Base UI is the actively maintained successor with a `render`-prop API. Further reasons not recorded.
- React Aria — not recorded.

## Consequences

- Components inherit Base UI behaviour and its gaps: Base UI 1.9 links no tooltip text through `aria-describedby`, so the library must add it.
- Base UI docs ship in the package (`docs/react/components/*.md`) and are the reference for wrappers.

## Premises

- P1. Base UI 1.9.0 accepts React 17–19 as peers — evidence: its package.json, checked 2026-11-28; `make test-react18` passes.

## Constraints

- C1. Every component works on React 18 — enforced by: `make test-react18`.
- C2. Every example passes axe — enforced by: `packages/styles/src/manifest.test.tsx`.
