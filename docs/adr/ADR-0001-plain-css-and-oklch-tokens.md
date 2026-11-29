---
id: ADR-0001
title: Style components with plain CSS and oklch design tokens in cascade layers
status: proposed
date: 2026-11-29
deciders: []
project: styles
repos: [styles]
governs: [packages/styles/src/tokens, packages/styles/src/components/*/*.css, tools/css-build.ts]
supersedes: []
superseded_by: []
builds_on: []
conflicts_with: []
relates_to: []
decided_in: []
constrains: []
implemented_by: []
enforced_by: ["packages/styles/src/theme/theme.test.tsx", "make test-consumers"]
review_by: ""
waivers: []
---

## Context

The five consuming apps are split across Tailwind 3, Tailwind 4 and no Tailwind, and across React 18 and 19 (owner, 2026-11-28). Three of them copy shadcn components and theme them through shadcn variables. The library must restyle per app and support light, dark and auto.

## Decision

Components are styled with plain CSS reading `--jp-*` custom properties, shipped in the `jp.tokens`, `jp.base`, `jp.components` and `jp.utilities` cascade layers, with an unlayered build for Tailwind 3. Colour ramps are derived in oklch from hue and chroma seeds with a fixed lightness per step, and semantic colours use `light-dark()`.

## Alternatives considered

- Tailwind-based components (shadcn style) — would tie every consumer to one Tailwind major; the owner chose "plain CSS + tokens" so Tailwind 3, Tailwind 4 and no-Tailwind apps all work.
- CSS-in-JS — not recorded beyond the owner's choice; it would also need a runtime that conflicts with server components.

## Consequences

- Any app restyles the library by setting CSS variables, with no build step.
- Derived tokens must be redeclared on every scope root, because Next.js lowers `light-dark()` and custom properties resolve where declared.
- Tailwind 4 apps must declare `@layer theme, base, jp, components, utilities;`; Tailwind 3 apps import `styles.unlayered.css` after split directive files.
- Container and media queries cannot read tokens, so breakpoints repeat their rem values.

## Premises

- P1. Fixed lightness per ramp step keeps every required pair at AA for any hue — evidence: `theme.test.tsx` sweeps 24 hues.
- P2. Next.js/Turbopack lowers `light-dark()` — evidence: fixture builds, 2026-11-28.

## Constraints

- C1. Required pairs meet AA in both schemes — enforced by: `packages/styles/src/theme/theme.test.tsx`.
- C2. Consumer CSS overrides library CSS without `!important` — enforced by: `make test-consumers`.
- C3. Component CSS uses tokens, not raw colours — unenforced.
