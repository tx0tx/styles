# Plan: @jplimack/styles (archived)

Archived 2026-11-29: superseded by the work graph in `tasks/backlog/`, where every item below was
imported. Do not add tasks here.

Full plan: `~/.claude/plans/golden-conjuring-map-of-ef4e94f0-4e18-48a8-b9bf-cf00bb7f9a77.md`

## Phase 0: skeleton

- [x] Workspace, Makefile with LOCALBIN, macros and dynamic help
- [x] Biome and Trunk config, CI and release workflows, Renovate, release-please
- [x] First commit; `make lint` and `make generate-check` run against it

## Phase 1: vertical slice

- [x] Token pipeline (210 tokens), light/dark/auto, scoped themes
- [x] `createTheme` with contrast checks; ThemeProvider, ThemeScript, ThemeToggle, StylesProvider
- [x] CSS build: layered, unlayered, per-component, fonts, Tailwind 3 preset, Tailwind 4 theme, shadcn bridge
- [x] Manifest generator with prop extraction; scaffold command
- [x] Components: Button, Badge, Card, Input, Select, Tabs, Dialog, ThemeToggle, Logo
- [x] Gallery: generated component pages, playground, token browser, theme editor
- [x] Brand book: overview, logo, colour, typography, voice, guidelines; JPlimack placeholder logos
- [x] MCP server: 10 tools, resources, prompt; stdio smoke test
- [x] Consumer fixtures: Tailwind 3 + React 18, Tailwind 4 + React 19, no Tailwind
- [x] Generated suites: render, server render, axe; React 18 run

## Phase 2: core UI

- [x] Typography, Layout, Actions, Forms, Feedback, Overlays (70 components, hooks); built in parallel worktrees, merged, browser-checked in light and dark

## Phase 3: navigation and data

- [ ] Navbar, SubNav, Sidebar, AppShell, menus, CommandPalette, Table, DataTable, Stat, Timeline, Tree, Calendar

## Phase 4: charts

- [ ] Chart components on the token palette; financial subpath

## Phase 5: marketing, media, remaining brand pages

- [ ] Heroes, pricing, feature grids, galleries, masonry, carousel, lightbox

## Phase 6: polish

- [ ] `jp-styles` CLI (theme build, gallery with a consumer brand and theme), brand asset pipeline, recipes in MCP, HTTP transport, Playwright visual regression

## Review

Phase 1 deviations from the plan, and why:

- Build uses plain `tsc` instead of a bundler: file-for-file output keeps `"use client"` and tree-shaking with no extra tooling.
- TypeScript 7 has no programmatic API, so the manifest tool reads prop types with TypeScript 6 (`typescript-api` alias).
- Per-component CSS is exported as `@jplimack/styles/css/<name>.css`.
- Derived tokens are declared on every theme scope root (not only `:root`), because Next.js lowers `light-dark()` by default and nested themes broke without it. Found by the fixture build.
- Tailwind 4 layer order is `theme, base, jp, components, utilities`; Tailwind 3 needs split directive files. Both verified in a browser.
- React 18 testing re-resolves the whole workspace through a pnpm hook; aliasing React inside one install mixed versions.
- Fixture checks assert on the static build output; the cascade itself was verified by hand in a browser this session, not yet by an automated browser test.
