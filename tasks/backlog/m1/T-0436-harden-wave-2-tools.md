---
id: T-0436
title: Close the gaps the wave-2 review found in the build tools and docs
kind: chore
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [tools/zip.ts, tools/zip.test.ts, tools/snippet-typecheck.ts, tools/snippet-typecheck.test.ts, tools/logical-properties.test.ts, tools/mcp-smoke.ts, packages/mcp/src/setup-guide.ts]
reuses: []
profile: ""
relates_to: [T-0421, T-0313, T-0262, T-0301, T-0311]
derived_from: "Opus review of the wave-2 merge (commit 0562cc9), follow-up findings 2, 3, 5, 6 and 9"
groomed_with: ""
source_key: ""
metadata: {}
---

## Outcome
The build tools reject inputs the review showed they accept, and the docs say what pasted examples need.

## Out of scope
- Mirroring arrow icons in examples; examples may stay left-to-right.
- VoiceOver list semantics for `list-style: none` lists across the library (a separate decision).

## Acceptance criteria
- AC1: `writeZip` rejects names with an empty or `.` segment, a leading drive letter (`C:/x`) or a NUL byte.
- AC2: `typecheckSnippets` reports nothing from `.tsx` files left in a reused `workDir` by an earlier run.
- AC3: the logical-properties guard names the properties it does not scan (`box-shadow` offsets, `translate`, `background-position`) in its test title or a failing check.
- AC4: `make mcp-inspect` fails within a second when the HTTP child exits before printing its listening line.
- AC5: the setup guide says to install `lucide-react` to paste examples that import icons.

## Readiness
Not yet groomed.
