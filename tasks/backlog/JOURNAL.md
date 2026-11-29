# Grooming journal

Append-only. One entry per pass: what was found, what was decided, what changed, and the counts.

## 2026-11-29/30: first full grooming run

- Scope: every open task (16 drafts decomposed into 97 leaves by five Opus slices; 8 frank tasks later cancelled; 88 open).
- Standard: this repository's own Definitions of Ready and Done (Charlotte's user-scope skill files moved mid-run); ten additions from the first audit.
- Audit 1 (seed 20261129): 92% escape rate; all defects fixed; ten patterns added to the Definition of Ready.
- Fix pass: five Opus agents, every task changed; 13 edges added; the `tools` vitest project given one owner (T-0006).
- Audit 2 (seed 20261130, no fixes): 96% escape rate, 32% blocking. Not converging.
- Ruling: change of method. Specify and pre-flight one wave at a time against the code as it stands, serialise tasks on shared hot files, and have Opus review each built wave before merge. Wave 1: 25 tasks.
