---
id: D-002
title: Which app adopts the library first?
type: decision
state: open
answer: ""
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
