---
id: T-0226
title: Deploy frank's themed dashboard with make up-full
kind: chore
state: cancelled
size: S
project: styles
repos: [frank]
groups: []
part_of: E-001
decomposed_from: T-0005
implements: []
depends_on: [T-0220, T-0223, T-0224, T-0225]
awaits: []
lanes: []
touches: [deploy/docker/dashboard.Dockerfile, docker-compose.yaml, dashboard/next.config.ts, dashboard/.dockerignore]
reuses: []
profile: ""
relates_to: []
derived_from: "E-001 proven when one of the five apps builds and deploys with it; frank deploys with make up-full (docker compose --profile full)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
`make up-full` in frank builds the dashboard container against GitHub Packages and serves the library-themed dashboard on port 3000.

## Out of scope
- A hosted deployment: frank has none (its `deploy/` holds only Docker and OTel config); the
  containerised `make up-full` stack is its deployment, which this plan takes as E-001's "deploys".
- The browser reaching the gateway from the container (`NEXT_PUBLIC_GATEWAY_URL=http://gateway:7700`
  is a Docker-network name the host browser cannot resolve): an existing frank issue, unchanged.
- Other services' container builds (gateway, adapters): untouched; if one fails, report it.

## Acceptance criteria
- AC1. Given `NODE_AUTH_TOKEN` exported in the shell, when
  `docker compose --profile full build dashboard` runs in frank, then it exits 0, and
  `docker history --no-trunc frank-dashboard` (the image compose names) contains no layer whose
  command includes the token value. (Check with
  `docker history --no-trunc <image> | grep -c "$NODE_AUTH_TOKEN"` printing `0`, without echoing the
  token.)
- AC2. Given `NODE_AUTH_TOKEN` unset, when the same build runs, then it exits non-zero (either compose
  reports the unset secret source or `npm ci` fails with E401) and no new `frank-dashboard` image is
  tagged. Positive control: AC1 with the token succeeds and tags the image.
- AC3. Given `make up-full` (or, if another service fails to build, `docker compose --profile full up -d dashboard`),
  when `curl -sf http://localhost:3000/` runs, then the HTML contains `class="jp-app-shell"` and
  `localStorage.getItem("jp-theme")`, and `curl -sf http://localhost:3000/memory` contains
  `jp-page-header`.
- AC4. Given the running container, when http://localhost:3000 is opened in a browser in light and
  dark, then it looks the same as the dev server did in T-0222 to T-0225 (warm paper / warm near-black, Inter
  Tight, library sidebar and header), so fonts and CSS were copied into the standalone output.

## Cases not decided here
None: with and without the token are AC1 and AC2; the served routes are AC3; static assets (CSS,
fonts) are AC4.

## Tests to write first
- AC2 — `the image cannot be built without registry auth` — `env -u NODE_AUTH_TOKEN docker compose --profile full build dashboard`
  — today it fails for a different reason (`COPY /app/.next/standalone` not found, because
  `output: "standalone"` is missing); after the change it must fail on the missing secret or E401.
- AC1 — the build with the token — fails today on the missing standalone output, and would fail on
  E401 once the library is in `package-lock.json` (T-0220) without the secret.
- AC3 — the two `curl … | grep -q` checks — fail today (no container serves the themed page).
- AC4 — browser check.

## Provides
- `dashboard/next.config.ts` with `output: "standalone"` (the Dockerfile already copies
  `.next/standalone`, which was never produced).
- `deploy/docker/dashboard.Dockerfile` that copies `.npmrc` and runs `npm ci` with the token from a
  BuildKit secret `npm_token` (never a build arg or env layer).
- `docker-compose.yaml`: `dashboard.build.secrets: [npm_token]` and top-level
  `secrets: { npm_token: { environment: NODE_AUTH_TOKEN } }`.
- `dashboard/.dockerignore` excluding `node_modules`, `.next`, `.env*`.

## Relies on
- T-0220 — `dashboard/.npmrc` (registry plus `${NODE_AUTH_TOKEN}`) and the library in
  `package-lock.json`.
- T-0223, T-0224, T-0225 — every page on library components, so the deployed dashboard is the
  finished migration (through them, T-0222's `jp-app-shell` frame and T-0221's `ThemeScript`, which
  AC3 and AC4 look for). This task is the end-to-end proof of T-0005, so it depends on every page.

## Contract
None in the library. In frank, building the dashboard image now requires `NODE_AUTH_TOKEN` in the
environment of `docker compose`.

## Measurement
None: no image-size budget in frank. Record the image size (`docker image ls`) in the report.

## Telemetry
None: the container's OTel environment variables are unchanged.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Build notes
1. In frank, branch `T-0226/container-deploy`. Read `deploy/docker/dashboard.Dockerfile`,
   `docker-compose.yaml` (the `dashboard` service), `dashboard/next.config.ts`, and the `up-full`
   target in frank's `Makefile`. Docker needs an unsandboxed run.
2. Record AC2's current failure first (missing standalone output).
3. `dashboard/next.config.ts`: add `output: "standalone"` beside `turbopack`.
4. `dashboard/.dockerignore`: `node_modules`, `.next`, `.env*` (one per line). Without it `COPY . .`
   would copy the host's macOS `node_modules` over the container's Linux ones.
5. Dockerfile build stage: `COPY package.json package-lock.json* .npmrc ./`, then replace `RUN npm ci`
   with `RUN --mount=type=secret,id=npm_token NODE_AUTH_TOKEN="$(cat /run/secrets/npm_token)" npm ci`
   (BuildKit mounts the secret only for this step; it is never written to a layer). Keep the user
   switches and the runtime stage as they are.
6. `docker-compose.yaml`: under `dashboard.build` add `secrets: [npm_token]`; add a top-level
   `secrets:` block `npm_token: { environment: NODE_AUTH_TOKEN }`.
7. Run AC1, AC2, then `make up-full` and AC3. Open http://localhost:3000 for AC4, toggling light and
   dark. Then `make down`.
8. Gates in frank: `make build-ts` (the standalone output must not break the local build),
   `make lint-ts`, AC1 to AC3.
9. Pitfalls: never pass the token as `--build-arg` or `ENV` (it would be stored in the image history,
   AC1). Do not print the token in logs or the report. Commit in frank:
   `build(dashboard): build the container with GitHub Packages auth and standalone output`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
