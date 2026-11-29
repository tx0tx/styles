---
id: ADR-0004
title: Generate the gallery, MCP answers and component tests from one manifest
status: proposed
date: 2026-11-29
deciders: []
project: styles
repos: [styles]
governs: [tools/manifest.ts, packages/styles/manifest.generated.json, apps/gallery, packages/mcp]
supersedes: []
superseded_by: []
builds_on: []
conflicts_with: []
relates_to: []
decided_in: []
constrains: []
implemented_by: []
enforced_by: ["make generate-check", "packages/styles/src/manifest.test.tsx"]
review_by: ""
waivers: []
---

## Context

The owner asked for a UI generated on the fly and an MCP server agents can use; both must stay true to the code as components are added.

## Decision

A generated manifest (each component's meta, prop types extracted with the TypeScript API, and example source) drives the gallery, the MCP server and generated server-render and axe tests. Setup guides and tool docs are data shared by the MCP server and the gallery docs.

## Alternatives considered

- Storybook — not chosen: a separate toolchain, and its stories would not feed the MCP server. Further reasons not recorded.
- Hand-written docs — drift from the code.

## Consequences

- Adding a component folder is the only step to appear everywhere.
- TypeScript 7 has no compiler API, so prop extraction uses TypeScript 6 as `typescript-api`.
- Meta and examples are required for every component.

## Premises

- P1. TypeScript 7.0 ships no programmatic API — evidence: package inspection, 2026-11-28.

## Constraints

- C1. Generated files are current — enforced by: `make generate-check`.
- C2. Every prop is documented — enforced by: `manifest.test.tsx` "documents every prop".
- C3. Docs tool list matches the server — unenforced until the docs pages land with their tool-docs test.
