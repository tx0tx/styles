---
id: T-0220
title: Install @jplimack/styles 0.2.0 in frank's dashboard from GitHub Packages
kind: chore
state: cancelled
size: XS
project: styles
repos: [frank]
groups: []
part_of: E-001
decomposed_from: T-0005
implements: []
depends_on: [T-0004, T-0227]
awaits: []
lanes: []
touches: [dashboard/.npmrc, dashboard/package.json, dashboard/package-lock.json]
reuses: []
profile: ""
relates_to: []
derived_from: "T-0005: the first app installs the published package; D-002 answered: frank (dashboard)"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
frank's dashboard resolves `@jplimack/styles@0.2.0` from GitHub Packages with a token read from the environment.

## Out of scope
- Importing anything from the package (styles, theme, components): T-0221 onwards.
- The container build's access to the registry: T-0226.
- Fixing frank's broken `make lint-ts` (`npm run typecheck` is called but no such script exists):
  T-0221 adds the script, since it is the first task that needs the gate.

## Acceptance criteria
- AC1. Given `NODE_AUTH_TOKEN` holds a classic token with `read:packages`, when
  `npm ls @jplimack/styles --depth=0` runs in `dashboard/`, then it prints `@jplimack/styles@0.2.0`,
  and `dashboard/package.json` lists `"@jplimack/styles": "0.2.0"` (exact, no caret).
- AC2. Given `dashboard/.npmrc`, when it is read, then it contains exactly the two lines
  `@jplimack:registry=https://npm.pkg.github.com` and
  `//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}`, and `git grep -nE 'ghp_|github_pat_|gho_' -- dashboard`
  prints nothing (no token is committed). Positive control: `git grep -n '_authToken' -- dashboard/.npmrc`
  prints the variable line.
- AC3. Given the installed package, when `make build-ts` runs in frank, then it exits 0 (nothing
  imports the package yet, so the build output is unchanged in behaviour).

## Cases not decided here
None: the only input is the token; with it absent or lacking scope, `npm install` fails with E401 or
E403 and the task stops (Build notes 2), which is the right answer.

## Tests to write first
- AC1 — `the dashboard resolves the published library` — shell check in `dashboard/`:
  `npm ls @jplimack/styles --depth=0 | grep -q '@jplimack/styles@0.2.0'` — fails before the install
  (`npm ls` prints `(empty)` and exits 1).
- AC2 — `the registry is configured without a secret` — `grep -qx '@jplimack:registry=https://npm.pkg.github.com' dashboard/.npmrc`
  — fails because the file does not exist.
- AC3 — `make build-ts` — passes before and must still pass after (regression guard, not red first).

## Provides
- `dashboard/.npmrc` (scope registry plus `${NODE_AUTH_TOKEN}` auth line), committed.
- `@jplimack/styles` `0.2.0` in `dashboard/package.json` `dependencies` and `package-lock.json`, with
  its `resolved` URL on `npm.pkg.github.com`.

## Relies on
- T-0004 — `@jplimack/styles` published to GitHub Packages from CI (0.2.0 released 2026-11-29); done.
- D-002 — frank is the first adopter; answered.
- T-0227 — frank's ADR-024 permits a packaged UI library (ADR-006 forbade it); install only after it.

## Contract
None: no library change. In frank, a new runtime dependency (the owner's own library; adoption is the
approved plan).

## Measurement
None: installing changes no shipped bundle until T-0221 imports the package.

## Telemetry
None: no runtime change; frank's OpenTelemetry setup is untouched.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Work in `/Users/jplimack/repos/frank` on a new branch `T-0220/install-styles` from its default
   branch. frank has no git remote: commit, never push. The session needs write access to
   `/Users/jplimack/repos/frank` (`nono run --allow /Users/jplimack/repos/frank -- claude` if
   sandboxed by nono).
2. Check the token first without printing it: `[ -n "$NODE_AUTH_TOKEN" ]`. If it is empty, or
   `npm view @jplimack/styles@0.2.0 version` (run in `dashboard/` after step 3) fails with E401/E403,
   stop and report that the owner must export a classic token with `read:packages` (see
   `tokenSteps` in `/Users/jplimack/repos/styles/packages/mcp/src/guide.ts`). Do not work around it.
3. Create `dashboard/.npmrc` with the two lines from `installSection` in
   `/Users/jplimack/repos/styles/packages/mcp/src/guide.ts` (copy them; the `${NODE_AUTH_TOKEN}`
   is literal text, npm expands it).
4. `cd dashboard && npm install --save-exact @jplimack/styles@0.2.0` (frank uses npm, see
   `package-lock.json`; unsandboxed, it writes the npm cache). npm installs the required peers
   (`react`, `react-dom`, already present) and skips the optional ones (`recharts`,
   `lightweight-charts`, `react-is`).
5. Gates in frank: `make build-ts`, then `cd dashboard && npm run lint` (0 errors; 7 pre-existing
   warnings in `gen/` are expected).
6. Commit in frank: `chore(dashboard): install @jplimack/styles 0.2.0 from GitHub Packages`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
