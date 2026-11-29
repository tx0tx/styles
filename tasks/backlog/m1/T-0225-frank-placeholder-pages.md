---
id: T-0225
title: Give frank's placeholder pages the library page header
kind: chore
state: cancelled
size: XS
project: styles
repos: [frank]
groups: []
part_of: E-001
decomposed_from: T-0005
implements: []
depends_on: [T-0222]
awaits: []
lanes: []
touches: [dashboard/app/conversations/page.tsx, dashboard/app/plugins/page.tsx, dashboard/app/trading/page.tsx]
reuses: []
profile: ""
relates_to: []
derived_from: "T-0005: a themed page; frank's three 'coming soon' pages"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
frank's Conversations, Plugins and Trading pages show their title and "coming soon" note in the library's page header style in both schemes.

## Out of scope
- Building those pages' real features (conversation browser, plugin lifecycle, D3 trading charts):
  frank's own backlog.
- The health and memory pages: T-0223, T-0224.

## Acceptance criteria
- AC1. Given `make build-ts`, when `conversations.html`, `plugins.html` and `trading.html` under
  `dashboard/.next/server/app/` are read, then each contains `jp-page-header` with an `<h1` whose text
  is Conversations, Plugins or Trading, and the description text unchanged from today.
- AC2. Given the frank source, when `grep -nE 'className=' dashboard/app/{conversations,plugins,trading}/page.tsx`
  runs, then it prints nothing. Positive control: on the parent commit it prints two lines per file.
- AC3. Given the dev server, when each page is opened in light and dark, then the title uses the
  library heading style and the note the muted description colour, legible in both.

## Cases not decided here
None: three static pages with fixed text.

## Tests to write first
- AC1 — `placeholder pages use the page header` —
  `for p in conversations plugins trading; do grep -q 'jp-page-header' .next/server/app/$p.html || exit 1; done`
  after `make build-ts` — fails today.
- AC2 — the grep above — fails today.
- AC3 — browser check.

## Provides
- The three pages as server components rendering
  `<PageHeader level={1} title="<Title>" description="<existing sentence>" />` from `@jplimack/styles`.

## Relies on
- T-0222 — `AppFrame` supplies `<main>` and padding.

## Contract
None.

## Measurement
None.

## Telemetry
None: static pages.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Build notes
1. In frank, branch `T-0225/placeholder-pages`. Each file becomes, for example:
   ```tsx
   import { PageHeader } from "@jplimack/styles";

   export default function PluginsPage() {
     return (
       <PageHeader
         level={1}
         title="Plugins"
         description="Plugin container status and lifecycle management — coming soon."
       />
     );
   }
   ```
   Keep each page's function name and its sentence exactly (Conversations: "Conversation history and
   live session browser — coming soon."; Trading: "Brokerage dashboard with D3 candlestick charts —
   coming soon.").
2. `PageHeader` has no hooks, so the pages stay server components (no `"use client"`).
3. Gates in frank: `make build-ts`, `make lint-ts`, AC1 and AC2. Browser check:
   `cd dashboard && npm run dev`, open the three routes, toggle light and dark.
4. Commit in frank: `feat(dashboard): use the @jplimack/styles page header on placeholder pages`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
