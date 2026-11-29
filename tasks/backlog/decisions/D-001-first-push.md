---
id: D-001
title: Push the repository to GitHub so CI can run?
type: approval
state: answered
answer: "Pushed straight to main; the owner pre-approved every step toward release (2026-11-29)."
who: user
blocks: [T-0001]
---

## Question
May the work be pushed to a branch on github.com/jplimack/styles so the CI workflow runs for the first time?

## Options
- A. Push a branch `setup/first-ci` and open a draft PR — CI runs on the PR; main stays untouched until you merge.
- B. Push straight to `main` — CI and release-please both run at once; harder to back out.

## Recommendation
A: the first CI run will surface environment differences, and a draft PR keeps them off main.

## What it blocks
T-0001
