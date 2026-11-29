---
id: T-0221
title: Load the library's stylesheet, fonts and theme in frank's root layout
kind: feature
state: cancelled
size: S
project: styles
repos: [frank]
groups: []
part_of: E-001
decomposed_from: T-0005
implements: []
depends_on: [T-0220]
awaits: []
lanes: []
touches: [dashboard/app/globals.css, dashboard/app/layout.tsx, dashboard/app/layout.module.css, dashboard/package.json]
reuses: []
profile: ""
relates_to: []
derived_from: "T-0005: the first app renders a themed page; guide.ts stylesheetSections['4'] and nextLayoutSection"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Every frank dashboard page renders on the library's warm paper and ink theme in Inter Tight, following the visitor's saved or system light/dark mode from first paint.

## Out of scope
- The navigation chrome (Sidebar, header, theme toggle): T-0222.
- Page contents (health cards, memory forms and table, placeholder pages): T-0223, T-0224, T-0225.
- Removing Tailwind from frank: it stays installed (frank ADR-024 from T-0227); only class strings
  disappear from JSX as pages migrate.
- A custom frank theme or accent hue: the library default is the look.

## Acceptance criteria
- AC1. Given `make build-ts` in frank, when `dashboard/.next/server/app/index.html` is read, then it
  contains `localStorage.getItem("jp-theme")` inside a `<script>` in `<head>` and the `<html>` tag has
  `lang="en"` and no `--font-geist` class.
- AC2. Given the same build, when the CSS files under `dashboard/.next/static/` are searched, then at
  least one contains `.jp-button`, `--jp-color-bg` and `Inter Tight Variable`, and none contains
  `Geist`. Positive control: the same search finds `Geist` in a build of the parent commit (record
  that once, before changing anything).
- AC3. Given `dashboard/app/globals.css`, when read, then it is exactly the Tailwind 4 setup from the
  library guide plus the mono font (Build notes 3) and nothing else: no `:root` colour variables, no
  `@theme inline` block, no `body` rule.
- AC4. Given `dashboard/package.json`, when `make lint-ts` runs in frank, then it exits 0 (the
  `typecheck` script it calls now exists).
- AC5. Given `npm run dev` in `dashboard/` and the browser emulating `prefers-color-scheme: light`
  then `dark`, when `/` and `/memory` load, then the page background is warm off-white in light and
  warm near-black in dark, body text is Inter Tight, and after setting
  `localStorage.setItem("jp-theme", "dark")` and reloading with a light system preference the page is
  dark from the first frame (no light flash).

## Cases not decided here
- Pages still styled by their own CSS modules (health and memory) keep Tailwind's colour variables
  until T-0223 and T-0224; they will look inconsistent in this commit, which is expected.
- A visitor who chose a mode before frank had a toggle: impossible, the toggle arrives in T-0222; the
  storage key is the library default `jp-theme`, so T-0222 needs no migration.

## Tests to write first
frank's dashboard has no test runner (adding one needs owner approval and is not needed here); the
checks are build-output assertions, run in `dashboard/` after `make build-ts` in frank.
- AC1 — `the root layout applies the saved mode before first paint` —
  `grep -q 'localStorage.getItem("jp-theme")' .next/server/app/index.html` — fails today (no
  ThemeScript).
- AC2 — `the library stylesheet and fonts are bundled` —
  `grep -l -- '--jp-color-bg' .next/static/chunks/*.css` prints a file, and
  `grep -l 'Geist' .next/static/chunks/*.css .next/static/media/* 2>/dev/null` prints nothing — fails
  today.
- AC3 — `globals.css is the guide's Tailwind 4 setup` — `diff` against the expected text in Build notes
  3 — fails today.
- AC4 — `make lint-ts` — fails today with "Missing script: typecheck".
- AC5 — browser check (Build notes 6).

## Provides
- `dashboard/app/globals.css` with the library's layered stylesheets, Inter Tight and JetBrains Mono.
- `dashboard/app/layout.tsx` rendering `ThemeScript` in `<head>` and wrapping the tree in
  `ThemeProvider` (both from `@jplimack/styles`), `suppressHydrationWarning` on `<html>`.
- `dashboard/app/layout.module.css` with classes `frame` and `main` (the body layout, until T-0222
  replaces it with `AppShell`).
- `"typecheck": "tsc --noEmit"` in `dashboard/package.json` scripts, so `make lint-ts` works.

## Relies on
- T-0220 — `@jplimack/styles` 0.2.0 installed in `dashboard/` with registry auth.

## Contract
None in the library. In frank, the root layout's markup changes; no route or API changes.

## Measurement
- Size: provisional, no evidence yet: frank has no CSS budget. Record the total gzip size of
  `.next/static/chunks/*.css` before and after (`cat … | gzip -c | wc -c`) in the report; expect
  roughly +37 kB (the library's `styles.css` budget is 40 kB) minus Geist.
- Eval gate: None.

## Telemetry
None: frank's `TelemetryProvider` stays exactly where it is (inside `ThemeProvider`), so browser spans
are unchanged (frank's telemetry rule is satisfied: no new RPCs).

## Fixtures
None. Reference setup: `/Users/jplimack/repos/styles/fixtures/tw4-react19/app/globals.css` and
`/Users/jplimack/repos/styles/fixtures/_shared/layout.tsx`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. In `/Users/jplimack/repos/frank`, branch `T-0221/load-theme` (commit, never push). Before editing,
   run `make build-ts` and record the AC2 positive control (Geist present).
2. Read `/Users/jplimack/repos/styles/packages/mcp/src/guide.ts` (`stylesheetSections["4"]`,
   `nextLayoutSection`), the `tw4-react19` fixture, and frank's `docs/adrs/020-frontend-dry-css.md`
   (styles in `.css` files, no Tailwind strings in JSX, no `style={{}}`).
3. Replace `dashboard/app/globals.css` with exactly:
   ```css
   /* Tailwind 4: the library layer goes after Tailwind's reset and before its utilities. */
   @layer theme, base, jp, components, utilities;
   @import "tailwindcss";
   @import "@jplimack/styles/fonts/inter-tight.css";
   @import "@jplimack/styles/fonts/jetbrains-mono.css";
   @import "@jplimack/styles/styles.css";
   @import "@jplimack/styles/tailwind.css";
   ```
4. `dashboard/app/layout.tsx`: remove the `next/font/google` import and both Geist constants; import
   `ThemeProvider` and `ThemeScript` from `@jplimack/styles` and `styles` from `./layout.module.css`;
   `<html lang="en" suppressHydrationWarning>` with no className; `<head><ThemeScript /></head>`;
   `<body>` with no className; inside it `<ThemeProvider><TelemetryProvider><div className={styles.frame}><Sidebar /><main className={styles.main}>{children}</main></div></TelemetryProvider></ThemeProvider>`.
   Keep `metadata` as is.
5. `dashboard/app/layout.module.css`:
   `.frame { display: flex; block-size: 100dvh; }` and
   `.main { flex: 1; overflow-y: auto; padding: var(--jp-space-6); }`.
   Add `"typecheck": "tsc --noEmit"` to `dashboard/package.json` scripts.
6. Browser check: `cd dashboard && npm run dev` (frank has no dashboard-only make target; `make dev`
   also starts Docker infra, not needed here) → http://localhost:3000 and /memory. In Chrome DevTools,
   Rendering → "Emulate CSS media feature prefers-color-scheme": light, then dark. Look at: page
   background (warm off-white / warm near-black, not pure white or cold grey), heading and body font
   (Inter Tight, tight tracking on the h1), no Arial anywhere. Then the AC5 localStorage reload. The
   old Sidebar and page modules will still show Tailwind neutrals; that is expected until T-0222 to
   T-0224.
7. Gates in frank: `make build-ts`, `make lint-ts`, the AC1 to AC3 greps.
8. Pitfalls: the library's `ThemeProvider` is a client component and `ThemeScript` renders an inline
   script; both are safe in this server layout (the library fixtures prove it). Tailwind 4's `dark:`
   variant follows the OS, not the library's `data-theme`; do not add any `dark:` class (T-0222 to
   T-0225 remove the existing ones). Commit in frank:
   `feat(dashboard): load the @jplimack/styles theme, fonts and stylesheet`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
