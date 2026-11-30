---
id: ADR-0003
title: Ship one private package with subpath entry points and optional peers for heavy engines
status: proposed
date: 2026-11-29
deciders: []
project: styles
repos: [styles]
governs: [packages/styles/package.json#exports, tools/entries.ts, tools/css-build.ts, .github/workflows/release.yml]
supersedes: []
superseded_by: []
builds_on: []
conflicts_with: []
relates_to: []
decided_in: [D-010]
constrains: []
implemented_by: []
enforced_by: ["make pack-check", "make test-consumers"]
review_by: ""
waivers: []
---

## Context

Five private apps consume the library. Charts need Recharts or lightweight-charts, which most apps never use.

## Decision

`@jplimack/styles` is published to GitHub Packages (private) as one package. Charts ship from `@jplimack/styles/charts` and `/charts/financial`, whose engines are optional peer dependencies; a component's meta `entry` decides its entry point. The MCP server ships as `@jplimack/styles-mcp` with a linked version. Stylesheets follow the same rule: chart-entry components ship in `charts.css` and marketing sections in `marketing.css` (each with an unlayered twin), decided in D-010.

## Alternatives considered

- Public npm — the owner chose private GitHub Packages.
- One package per component or area — apps would track many versions; one version keeps apps in step. Further reasons not recorded.

## Consequences

- Consumers need a GitHub token with `read:packages` and an `.npmrc` scope line.
- The main entry must never import an optional peer.
- Releases go through release-please with linked versions.

## Premises

- P1. GitHub Packages npm registry requires a classic token — evidence: GitHub Docs, checked 2026-11-29.

## Constraints

- C1. Exports resolve and types are correct — enforced by: `make pack-check` (publint, attw).
- C2. The main entry builds without optional peers — enforced by: `make test-consumers`.
