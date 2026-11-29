---
id: T-0223
title: Render frank's system health page from library components
kind: feature
state: cancelled
size: S
project: styles
repos: [frank]
groups: []
part_of: E-001
decomposed_from: T-0005
implements: []
depends_on: [T-0222]
awaits: []
lanes: []
touches: [dashboard/app/page.tsx, dashboard/app/page.module.css]
reuses: []
profile: ""
relates_to: [T-0224]
derived_from: "T-0005: a themed page; frank dashboard/app/page.tsx (System Health)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
frank's System Health page shows its loading, error, empty and per-component states with library components in the shared look, in light and dark.

## Out of scope
- The data flow: `adminClient.getHealth`, the 10-second refresh and `protoStatusToUI` stay exactly as
  they are.
- The navigation frame: T-0222. The memory page: T-0224.
- Charts or history of health over time: not on this page today.

## Acceptance criteria
- AC1. Given `make build-ts`, when `dashboard/.next/server/app/index.html` (prerendered in the loading
  state) is read, then it contains one `<h1` with text "System Health" inside `class="jp-page-header"`,
  a `jp-spinner` element and the text "Fetching health data…".
- AC2. Given the dev server with the gateway stopped, when `/` loads, then after the request fails the
  page shows a danger `Alert` whose title is "Gateway unreachable" and whose description is the error
  message, and no overall badge.
- AC3. Given the gateway running (`make dev` in frank) and reporting components, when `/` loads, then
  each component is a `Card` whose title (an `<h2>`) is the component name and which shows a
  `StatusDot` labelled Healthy, Degraded, Unhealthy or Unknown with tone success, warning, danger or
  neutral, and the header shows a soft `Badge` with the overall status in the same tone.
- AC4. Given the gateway answers with no components, when `/` loads, then an `EmptyState` titled
  "No components reported" is shown. (Exercise it by temporarily replacing `res.components` with `[]`
  in `fetchHealth`, then revert.)
- AC5. Given the frank source, when `grep -nE 'className=|style=\{\{' dashboard/app/page.tsx` runs, then
  it prints nothing, and `dashboard/app/page.module.css` does not exist. Positive control: the same
  grep on the parent commit prints the old `styles.*` classNames.

## Cases not decided here
None: the four render states (loading, error, empty, populated) are AC1 to AC4 and the four statuses
are AC3; a component with an empty `message` renders no message line (same branch as today, kept).

## Tests to write first
No test runner in frank's dashboard (see T-0221).
- AC1 — `the health page is built from library components` —
  `grep -q 'jp-page-header' .next/server/app/index.html && grep -q 'jp-spinner' .next/server/app/index.html`
  after `make build-ts` — fails today.
- AC5 — the grep above — fails today.
- AC2, AC3, AC4 — browser checks (Build notes 5).

## Provides
- `dashboard/app/page.tsx` rendering `Stack`, `PageHeader`, `Badge`, `Inline`, `Spinner`, `Text`,
  `Alert`/`AlertTitle`/`AlertDescription`, `EmptyState`, `Grid`, `Card`/`CardHeader`/`CardTitle`/`CardContent`
  and `StatusDot` from `@jplimack/styles`, with the mapping constants
  `const STATUS_TONE: Record<UIHealthStatus, "success" | "warning" | "danger" | "neutral">` and
  `const STATUS_LABEL: Record<UIHealthStatus, string>`.

## Relies on
- T-0222 — `AppFrame` renders the page inside `AppShellMain`, so the page supplies no `<main>` and no
  outer padding.

## Contract
None in the library or in frank's RPCs.

## Measurement
None: no budget in frank.

## Telemetry
None: the RPC call and its spans are unchanged (frank's sentinel invariant concerns RPCs, untouched).

## Fixtures
None; AC4 uses the temporary edit described there.

## Readiness
All Definition of Ready items hold.

## Build notes
1. In frank, branch `T-0223/health-page`. Read `dashboard/app/page.tsx` and its module, and the
   library components named in Provides (source under
   `/Users/jplimack/repos/styles/packages/styles/src/components/<slug>/<slug>.tsx`, or
   `styles_get_component` on the MCP server).
2. Layout decisions (do not change): the page is `<Stack gap="6">`. Header:
   `<PageHeader level={1} title="System Health" meta={!loading && !error ? <Badge variant="soft" tone={STATUS_TONE[overallStatus]}>{STATUS_LABEL[overallStatus]}</Badge> : undefined} />`.
   Loading: `<Inline gap="2" align="center"><Spinner size="sm" tone="neutral" label="Fetching health data" /><Text size="sm" tone="muted">Fetching health data…</Text></Inline>`.
   Error: `<Alert tone="danger"><AlertTitle>Gateway unreachable</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>`.
   Empty: `<EmptyState headingLevel={2} title="No components reported" description="The gateway answered but listed no components." />`.
   Populated: `<Grid minItemWidth="14rem" gap="4">` of `StatusCard`s. Footer: `<Text size="xs" tone="muted">` with the existing "Last checked…" / "Waiting for first response…" text.
3. `StatusCard` becomes:
   `<Card><CardHeader><CardTitle level={2}>{label}</CardTitle></CardHeader><CardContent><Stack gap="1"><StatusDot tone={STATUS_TONE[status]} label={STATUS_LABEL[status]} />{message ? <Text size="sm" tone="muted" truncate title={message}>{message}</Text> : null}</Stack></CardContent></Card>`.
   Cards are not tinted by status: colour lives only in the dot and the badge (the library's
   restraint; the old green/yellow/red card fills go). Remove the duplicate `UIStatus` type (use
   `UIHealthStatus`). `STATUS_LABEL`: Healthy, Degraded, Unhealthy, Unknown.
4. Delete `dashboard/app/page.module.css` and its import.
5. Browser check, `cd dashboard && npm run dev` → http://localhost:3000, light and dark (theme toggle):
   loading line (spinner and muted text on one baseline), then the error Alert with the gateway
   stopped. Start the stack with `make dev` in frank (Docker) for the populated grid: cards align in
   as many 14rem columns as fit, titles in Inter Tight, the status dot colours legible in both
   schemes, long messages truncate with an ellipsis and show in full on hover. Narrow to 375 px: one
   column. Report if the populated state could not be seen.
6. Gates in frank: `make build-ts`, `make lint-ts`, the AC1 and AC5 greps.
7. Pitfalls: the page stays `"use client"` (it uses state and effects). ADR-020: no Tailwind classes,
   no `style={{}}`; if a spacing need is not met by `Stack`/`Inline`/`Grid` props, add a CSS module with
   `var(--jp-space-*)` rather than inline styles. Commit in frank:
   `feat(dashboard): render system health with @jplimack/styles components`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
