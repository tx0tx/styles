---
id: D-006
title: Which VS Code MCP config should the docs lead with?
type: decision
state: answered
answer: "A (owner delegated: go with recommendations, 2026-11-29)"
who: user
blocks: [T-0034]
---

## Question
VS Code now prefers the portable `.mcp.json`; the docs currently lead with `.vscode/mcp.json`. Which first?

## Options
- A. Lead with the portable `.mcp.json` (also read by Claude Code) and keep `.vscode/mcp.json` as an alternative.
- B. Keep `.vscode/mcp.json` first.

## Recommendation
A: one file serves the most tools.

## What it blocks
T-0034
