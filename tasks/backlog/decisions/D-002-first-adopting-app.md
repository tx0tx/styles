---
id: D-002
title: Which app adopts the library first?
type: decision
state: answered
answer: "frank (dashboard): the smallest UI (8 TSX files, no copied UI kit), so it proves install, theming and release cheapest. Chosen by the groomer; the owner delegated the choice on 2026-11-29."
who: user
blocks: [T-0005]
---

## Question
Which of the five apps should be the first to install the library?

## Options
- A. The app with the least existing UI — lowest migration cost; proves install and theming.
- B. One of the shadcn-based apps — proves the shadcn bridge; more to migrate.
- C. nobledragon.io (React 18) — proves the oldest supported React in production.

## Recommendation
A, then B: prove the release path cheaply before a larger migration.

## What it blocks
T-0005
