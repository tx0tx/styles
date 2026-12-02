# @tx0tx/styles

The shared design system for JPlimack's React apps (tokens, themeable components, charts, a brand book)
plus an MCP server, so every app looks consistent and coding agents build UI with it correctly. Its users
are the five JPlimack apps and their developers, and the coding agents that build UI in them.

## Current phase

Building. Components, gallery, docs and the MCP server are being written now; nothing is released yet.
Code may be written for any task that is Ready.

## Outcomes

- Each app installs it and gets a working, themed UI — proven when `make test-consumers` passes for
  Tailwind 3 + React 18, Tailwind 4 + React 19 and no-Tailwind fixtures, and one real app adopts it.
- An app injects its own look without touching component code — proven when a theme restyles every
  component and the contrast check reports WCAG AA in light and dark.
- Every component is accessible and renders on the server — proven by the generated server-render and
  axe suites on React 18 and 19.
- Agents build correct UI from the MCP server — proven when an agent using only MCP answers produces a
  page that passes `styles_validate_usage` and builds.
- Docs never drift — proven when a new component appears in the gallery, docs and MCP with no hand
  edits, and every docs example is tested.

## Not this project

- App-specific components (trading widgets, tax forms, catalogue pages) — they live in the app that
  needs them; this library stays generic.
- A public release or a Figma/design-tool kit — distribution is private GitHub Packages, and the
  gallery and brand book are the design reference. Revisit only by decision.

## Commands

```sh
make help            # every target, by section
make install         # dependencies (pinned pnpm in ./bin)
make gallery         # gallery, docs and brand book at http://localhost:5173
make new-component NAME=date-picker CATEGORY=forms
make generate        # tokens, entry points, manifest, brand data
make lint            # Trunk: Biome, actionlint, yamllint, markdownlint, secrets
make typecheck
make test            # unit, server-render and axe suites; FILTER=<file name part>
make test-react18    # the same suites on React 18
make test-consumers  # pack and build the Next.js fixture apps
make pack-check      # exports, types, contents, size budgets
make mcp-inspect     # call every MCP tool against the built package
make ci              # everything CI runs
```

## Layout

- `packages/styles` — `@tx0tx/styles`: tokens, theme, components, brand, CSS build. Depends on no
  other workspace package.
- `packages/mcp` — `@tx0tx/styles-mcp`: the MCP server and its docs data. Depends on
  `@tx0tx/styles` (built package; source in tests).
- `apps/gallery` — private Vite app: gallery, docs, brand book, theme editor. Reads library source.
- `fixtures/*` — Next.js consumer apps that install the packed tarball; never imported by anything.
- `tools/*` — generators and checks run by `make`; may import library source, never the reverse.
- Entry points: `@tx0tx/styles` (main), `/charts` (Recharts), `/charts/financial`
  (lightweight-charts). A component's meta `entry` decides which; the main entry never imports an
  optional peer.

## Constraints

- Commits, pushes and merging pull requests once `ci-gate` passes are pre-approved by the owner
  (standing approval, 2026-12-02); don't ask. New dependencies and force-pushes still need the
  owner's go-ahead; publishing happens only from CI (`make publish`).
- Versions are exact pins; dependency updates arrive through Renovate.
- React 18.2+ and 19 are both supported (`make test-react18`); use `forwardRef`, not React-19-only APIs.
- Apps on Tailwind 3, Tailwind 4 and no Tailwind are all supported (`make test-consumers`).
- Size budgets (gzip): `styles.css` and `styles.unlayered.css` 40 kB, `tokens.css` 6 kB (`charts.css` and `marketing.css` carry chart and marketing component styles, D-010); per-entry JS
  JS entries (published module graph): main 113.5 kB, `/charts` 12.5 kB, `/charts/financial` 7.5 kB.
- Node ≥ 24; CI uses `.node-version`.
