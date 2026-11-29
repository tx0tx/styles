---
id: D-005
title: How do apps get icons?
type: decision
state: answered
answer: "A (owner delegated: go with recommendations, 2026-11-29)"
who: user
blocks: [T-0310]
---

## Question
Should the library offer a public icon set, and how?

## Options
- A. lucide-react as an optional peer, documented, with components accepting any icon node; internal icons stay inlined.
- B. Export the library's internal icons — a small, inconsistent set.
- C. No icon guidance.

## Recommendation
A: most compatible, and adds no required dependency.

## What it blocks
T-0014
