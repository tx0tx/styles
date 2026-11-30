---
id: T-0372
title: Search the whole gallery from a ⌘K palette
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0040
implements: []
depends_on: [T-0353, T-0370, T-0371, T-0438]
awaits: []
lanes: []
touches: [apps/gallery/src/search/search-index.ts, apps/gallery/src/search/search-index.test.ts, apps/gallery/src/search/search-palette.tsx, apps/gallery/src/search/search-palette.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/app-search.test.tsx, apps/gallery/src/gallery.css, tools/gallery-budget.ts, packages/styles/src/components/command-palette/command-palette.tsx, packages/styles/src/components/command-palette/use-command-palette-shortcut.ts, packages/styles/src/components/command-palette/index.ts]
reuses: [T-0370, T-0353]
profile: ""
relates_to: [T-0261]
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): '⌘K search built on the library's own CommandPalette over components, docs pages, tokens and brand pages'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0353, T-0370, T-0371, T-0438]
---

## Outcome
A developer reaches any component, docs page, brand page or token by pressing ⌘K (or Ctrl+K), typing part of its name and pressing Enter.

## Out of scope
- Searching descriptions, props or example code: not planned; items match on value and keywords only (cmdk's fuzzy scorer over long descriptions matches almost anything).
- Collapsible sidebar sections: T-0373. Landing page: T-0374.
- Changes to the library's `CommandPalette` API: none. The only library change is moving `useCommandPaletteShortcut` and `CommandPaletteShortcutState` into their own module (same exports, same behaviour), so a shell that binds the shortcut does not pull cmdk into its first load.
- A browser check: the owner stopped browser testing; AC6 is an `App` test.

## Decisions made here
- The sidebar's "Filter components" field is removed; a "Search" button that opens the palette takes its place (the palette's a11y notes require a visible opener).
- Groups, in order: **Pages** (docs, explore, foundations, brand book), **Components** (by name), **Tokens** (in token-file order). Tokens appear only once the search has at least `TOKEN_QUERY_MIN = 2` characters, so an empty palette lists 162 entries (14 pages and 148 components, counted by `make generate`'s `manifest: 148 components` line), not 407 (with the 245 tokens, `tokens: wrote 245 tokens`).
- Item fields: pages `{ value: page.path, label: page.label, hint: <section>, keywords: [page.label] }` with sections `Docs`, `Explore`, `Foundations`, `Brand book`; components `{ value: componentPath(slug), label: name, hint: categoryLabel(category), keywords: [name, slug, category] }`; tokens `{ value: `/foundations/tokens?q=${name}`, label: cssVar, hint: group, keywords: [name, group] }`.
- Choosing an item sets `window.location.hash` to `href(item.value)` and closes the palette; reopening starts with an empty search.
- The shortcut hook lives in `use-command-palette-shortcut.ts`: measured in the pre-flight copy, importing it from `command-palette.tsx` put that whole module and cmdk into the gallery's first load (+20,106 bytes gzipped, over the 160,000 budget); from its own module the growth is 267 bytes.

## Acceptance criteria
- AC1. Given two `ComponentSummary` entries (`Dialog`/`dialog`/`overlays`, `Button`/`button`/`actions`) and two `TokenRecord`s (`color-bg` group `color`, `radius-md` group `radius`), when `buildSearchIndex(components, tokens)` runs, then it returns exactly three groups headed `Pages`, `Components`, `Tokens`: Pages holds one item per `SitePage` of `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `BRAND_PAGES` in that order with the page fields above; Components is `[{ value: "/components/button", label: "Button", hint: "Actions", keywords: ["Button", "button", "actions"] }, { value: "/components/dialog", label: "Dialog", hint: "Overlays", keywords: ["Dialog", "dialog", "overlays"] }]`; Tokens is `[{ value: "/foundations/tokens?q=color-bg", label: "--jp-color-bg", hint: "color", keywords: ["color-bg", "color"] }, { value: "/foundations/tokens?q=radius-md", label: "--jp-radius-md", hint: "radius", keywords: ["radius-md", "radius"] }]`.
- AC2. Given no components and no tokens, when `buildSearchIndex([], [])` runs, then it returns only the `Pages` group (empty groups are omitted).
- AC3. Given `<SearchPalette open groups={buildSearchIndex(fixtureComponents, fixtureTokens)} onNavigate={onNavigate} onOpenChange={onOpenChange} />` with an empty search, when it renders, then no option whose accessible name starts with `--jp-color-bg` exists. Positive control: after typing `co` (two characters) that option appears.
- AC4. Given the same palette, when the user types `dialog` and clicks the option whose accessible name starts with `Dialog` (not `AlertDialog`), then `onNavigate` is called exactly once with `/components/dialog` and `onOpenChange` is called with `false`.
- AC5. Given the search `zzzz`, when the palette renders, then the text `Nothing matches that search.` is shown and no element with role `option` exists. Positive control: AC4's search `dialog` in the same palette lists options.
- AC6. Given `<App />` on `#/docs/getting-started`, when Ctrl+K is pressed, then the dialog named `Search the gallery` opens with focus in its combobox, and typing `color-bg` and clicking the option named `--jp-color-bg` + `color` sets `window.location.hash` to `#/foundations/tokens?q=color-bg` and closes the dialog; clicking the sidebar button named `Search ⌘K` opens the same dialog, and no `Filter components` field exists.

## Cases not decided here
- Two items with the same value: impossible; paths are unique (T-0370 AC1) and slugs and token names are unique in their manifests.
- A search of exactly one character: tokens stay hidden (rule above); covered by AC3's two-character control.
- Ranking ties: left to cmdk's scorer; not specified.

## Tests to write first
- AC1 — `groups pages, components and tokens with paths and hints` — `apps/gallery/src/search/search-index.test.ts`, vitest project `docs`, `make test FILTER=search-index` — `expect(buildSearchIndex(components, tokens)).toEqual([{ heading: "Pages", items: expectedPages }, { heading: "Components", items: [<the two AC1 component literals>] }, { heading: "Tokens", items: [<the two AC1 token literals>] }])`, `expectedPages` built in the test as `[...pages(DOCS_PAGES, "Docs"), ...pages(EXPLORE_PAGES, "Explore"), ...pages(FOUNDATION_PAGES, "Foundations"), ...pages(BRAND_PAGES, "Brand book")]` with `pages = (list: readonly SitePage[], hint: string) => list.map((page) => ({ value: page.path, label: page.label, hint, keywords: [page.label] }))`; fails before because `./search-index.ts` does not exist.
- AC2 — `omits empty groups` — same file — `expect(buildSearchIndex([], []).map((group) => group.heading)).toEqual(["Pages"])`; fails before because `./search-index.ts` does not exist.
- AC3 — `hides tokens until two characters are typed` — `apps/gallery/src/search/search-palette.test.tsx`, vitest project `docs` — `expect(screen.queryByRole("option", { name: /^--jp-color-bg/ })).toBeNull()`, then `await userEvent.type(screen.getByRole("combobox"), "co")` and `expect(await screen.findByRole("option", { name: /^--jp-color-bg/ })).toBeInTheDocument()`; fails before because `./search-palette.tsx` does not exist.
- AC4 — `navigates to the chosen item and closes` — same file — `await userEvent.type(screen.getByRole("combobox"), "dialog")`, `await userEvent.click(screen.getByRole("option", { name: /^Dialog/ }))` (click rather than Enter, so cmdk's ranking between Dialog and AlertDialog does not matter), `expect(onNavigate).toHaveBeenCalledTimes(1)`, `expect(onNavigate).toHaveBeenCalledWith("/components/dialog")`, `expect(onOpenChange).toHaveBeenCalledWith(false)`; fails before because the module does not exist.
- AC5 — `says when nothing matches` — same file — type `zzzz`; `expect(screen.getByText("Nothing matches that search.")).toBeInTheDocument()` and `expect(screen.queryAllByRole("option")).toEqual([])`; fails before because the module does not exist.
- AC6 — `opens on Ctrl+K and goes to the chosen token` and `opens from the sidebar's Search button` — `apps/gallery/src/app-search.test.tsx`, vitest project `docs`, written like `app-tokens-query.test.tsx` (render `<ThemeProvider><ThemeEditorProvider><App /></ThemeEditorProvider></ThemeProvider>`, `FIND_TIMEOUT_MS = 15_000`, `TEST_TIMEOUT_MS = 20_000`, `afterEach(() => { window.location.hash = ""; })`). First test: `window.location.hash = "#/docs/getting-started"`, render, `await userEvent.keyboard("{Control>}k{/Control}")`, `const dialog = await screen.findByRole("dialog", { name: "Search the gallery" }, { timeout: FIND_TIMEOUT_MS })`, `const field = screen.getByRole("combobox")`, `expect(dialog).toContainElement(field)`, `await waitFor(() => expect(field).toHaveFocus())`, `await userEvent.type(field, "color-bg")`, `await userEvent.click(screen.getByRole("option", { name: /^--jp-color-bg\s*color$/ }))` (the full name, since `--jp-color-bg-subtle` and others also start with `--jp-color-bg`), `expect(window.location.hash).toBe("#/foundations/tokens?q=color-bg")`, `expect(screen.queryByRole("dialog", { name: "Search the gallery" })).toBeNull()`. Second test: same hash and render, `expect(screen.queryByRole("textbox", { name: "Filter components" })).toBeNull()`, `await userEvent.click(screen.getByRole("button", { name: /^Search/ }))`, `expect(await screen.findByRole("dialog", { name: "Search the gallery" }, { timeout: FIND_TIMEOUT_MS })).toBeInTheDocument()`. Both fail before: no dialog named `Search the gallery` and no button named `Search` exist (seen in the pre-flight copy).

## Provides
- `apps/gallery/src/search/search-index.ts`:
  - `export interface SearchItem { value: string; label: string; hint: string; keywords: string[] }`
  - `export interface SearchGroup { heading: string; items: SearchItem[] }`
  - `export const TOKEN_QUERY_MIN = 2`
  - `export function buildSearchIndex(components: ComponentSummary[], tokens: TokenRecord[]): SearchGroup[]`
- `apps/gallery/src/search/search-palette.tsx`:
  - `export interface SearchPaletteProps { open: boolean; onOpenChange: (open: boolean) => void; groups: SearchGroup[]; onNavigate: (path: string) => void }`
  - `export function SearchPalette({ open, onOpenChange, groups, onNavigate }: SearchPaletteProps)` — pure, tested.
  - `export function GallerySearch({ open, onOpenChange, components }: { open: boolean; onOpenChange: (open: boolean) => void; components: ComponentSummary[] })` — imports `@jplimack/styles/tokens.json`, memoises `buildSearchIndex`, navigates with `window.location.hash = href(path)`; loaded lazily by the gallery shell (chunk `search-palette`, listed in `GALLERY_RULES.lazyChunks`).
- `packages/styles/src/components/command-palette/use-command-palette-shortcut.ts`: `export interface CommandPaletteShortcutState { open: boolean; onOpenChange: (open: boolean) => void }` and `export function useCommandPaletteShortcut(key = "k"): CommandPaletteShortcutState`, moved verbatim; `command-palette.tsx` re-exports both and the component's `index.ts` exports them from the new module. Public exports unchanged.
- In the gallery shell (`App`): `useCommandPaletteShortcut()`; a sidebar `Button` (`variant="outline"`, `tone="neutral"`, `size="sm"`, `aria-keyshortcuts="Meta+K Control+K"`) labelled `Search` with `<Kbd>⌘K</Kbd>` in place of the filter field; the palette mounts on first open and stays mounted.

## Relies on
- T-0353 — `ComponentSummary` from `apps/gallery/src/manifest-index.ts`, and the shell's `index` from `virtual:jp-manifest-index`.
- T-0370 — `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `BRAND_PAGES` (`readonly SitePage[]`), `categoryLabel(category: Category): string`, `componentPath(slug: string): string` from `apps/gallery/src/site-map.ts` (done).
- T-0371 — route form `/foundations/tokens?q=<token name>` handled by `Page`, and the `docs` vitest alias for `@jplimack/styles/tokens.json` (done).
- T-0438 — `GALLERY_RULES.lazyChunks`, `make gallery-budget` and the ratchet rule (done).

## Contract
None: gallery-internal; uses only public library exports (`CommandPalette`, `CommandPaletteInput`, `CommandPaletteList`, `CommandPaletteEmpty`, `CommandPaletteGroup`, `CommandPaletteItem`, `useCommandPaletteShortcut`, `Button`, `Kbd`, `TokenRecord`). The hook's move keeps every export name and signature, so it is not a breaking change (commit as `feat:`).

## Measurement
- Benchmark: None: about 400 items in cmdk is well within its range.
- First load: `make gallery-budget`. Measured in the pre-flight copy (wave 8 plus the parallel reading-direction switch plus this task): `initial JavaScript` 148,041 before and 148,308 after, against the 160,000 budget; no budget change. Record both figures in the commit message.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline literals in both test files: `ComponentSummary[]` with a `description` each (the index test: `{ name: "Dialog", slug: "dialog", category: "overlays", description: "A modal window." }` and `{ name: "Button", slug: "button", category: "actions", description: "Runs an action." }`; the palette test adds `{ name: "AlertDialog", slug: "alert-dialog", category: "overlays", description: "Asks to confirm." }` and `{ name: "Input", slug: "input", category: "forms", description: "One line of text." }`), and two `TokenRecord`s: `{ name: "color-bg", cssVar: "--jp-color-bg", tier: "semantic", group: "color", value: "light-dark(white, black)", description: "Page background." }` and `{ name: "radius-md", cssVar: "--jp-radius-md", tier: "primitive", group: "radius", value: "0.5rem", description: "Default corner radius." }`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Pre-flight 2026-11-30 against wave 8 (T-0353, T-0361, T-0433) applied, with T-0261 alongside: every test was seen failing before and passing after; `make typecheck`, `make test`, `make gallery-budget` pass.
- Parallel builds: `app.tsx` is shared with T-0261. Both sets of edits were applied to copies and combined with `git merge-file` against the wave-8 base: no conflicts. Keep to the exact insertion points in step 6. `tools/gallery-budget.ts` is edited by no other task of this wave. No other task of the wave touches `command-palette/`.
- The browser check (old AC6) was replaced by the `App` test; the old conditional budget step was resolved by measuring (Decisions, Measurement).

## Build notes
1. Read `packages/styles/src/components/command-palette/command-palette.tsx` (props; `CommandPaletteItem`'s `value`/`keywords`/`onSelect`, and `closeOnSelect` defaulting to `true`, which closes through `onOpenChange(false)`), its `index.ts`, its `command-palette.examples.tsx` (`ThemeCommands`, the pattern for `value` + `keywords`), and `apps/gallery/src/app-tokens-query.test.tsx` (the `App` test pattern). jsdom's `scrollIntoView` and `ResizeObserver` are already stubbed for every test by `tools/test-setup.ts`; add no stubs.
2. Write the five test files' tests from "Tests to write first" and run `make test FILTER=search-` and `make test FILTER=app-search`; see them fail.
3. Hook move: create `packages/styles/src/components/command-palette/use-command-palette-shortcut.ts` containing `"use client";`, a blank line, `import { useEffect, useState } from "react";`, a blank line, then the `CommandPaletteShortcutState` interface and the `useCommandPaletteShortcut` function cut verbatim (with their doc comments) from the end of `command-palette.tsx`. In `command-palette.tsx`, drop `useEffect,` and `useState,` from the `react` import and end the file with `export { type CommandPaletteShortcutState, useCommandPaletteShortcut } from "./use-command-palette-shortcut.ts";` (the examples and tests import the hook from `./command-palette.tsx`; leave them unchanged). In the component's `index.ts`, remove `type CommandPaletteShortcutState,` and `useCommandPaletteShortcut,` from the `./command-palette.tsx` export list and add `export { type CommandPaletteShortcutState, useCommandPaletteShortcut } from "./use-command-palette-shortcut.ts";` after it. `make generate` then leaves `manifest.generated.json`, `llms.generated.txt` and `packages/styles/src/index.ts` unchanged (checked).
4. `search-index.ts`: `import type { TokenRecord } from "@jplimack/styles";`, `import type { ComponentSummary } from "../manifest-index.ts";`, and `BRAND_PAGES, categoryLabel, componentPath, DOCS_PAGES, EXPLORE_PAGES, FOUNDATION_PAGES, type SitePage` from `../site-map.ts`. A helper `function pageItems(pages: readonly SitePage[], hint: string): SearchItem[]` maps the page fields; components are `[...components].sort((a, b) => a.name.localeCompare(b.name))` mapped to the component fields; tokens are mapped in order; the function returns `groups.filter((group) => group.items.length > 0)`.
5. `search-palette.tsx`: imports `CommandPalette, CommandPaletteEmpty, CommandPaletteGroup, CommandPaletteInput, CommandPaletteItem, CommandPaletteList, type TokenRecord` from `@jplimack/styles`, `tokens` from `@jplimack/styles/tokens.json`, `useMemo, useState` from `react`, `type ComponentSummary` from `../manifest-index.ts`, `href` from `../router.ts`, `buildSearchIndex, type SearchGroup, TOKEN_QUERY_MIN` from `./search-index.ts`. `SearchPalette` holds `const [query, setQuery] = useState("");` and renders `<CommandPalette open={open} onOpenChange={(next) => { if (!next) setQuery(""); onOpenChange(next); }} label="Search the gallery">`, `<CommandPaletteInput value={query} onValueChange={setQuery} placeholder="Search components, docs and tokens…" />`, `<CommandPaletteList>` holding `<CommandPaletteEmpty>Nothing matches that search.</CommandPaletteEmpty>` then `groups.filter((group) => group.heading !== "Tokens" || query.trim().length >= TOKEN_QUERY_MIN).map((group) => <CommandPaletteGroup key={group.heading} heading={group.heading}>…</CommandPaletteGroup>)`, each item `<CommandPaletteItem key={item.value} value={item.value} keywords={item.keywords} onSelect={onNavigate}><span className="g-search__row"><span>{item.label}</span><span className="g-search__hint">{item.hint}</span></span></CommandPaletteItem>`. `GallerySearch`: `const groups = useMemo(() => buildSearchIndex(components, tokens as TokenRecord[]), [components]);` and `return <SearchPalette open={open} onOpenChange={onOpenChange} groups={groups} onNavigate={(path) => { window.location.hash = href(path); }} />;`.
6. `app.tsx` (exact places; T-0261 edits other lines of this file in parallel):
   - Replace the `@jplimack/styles` import line with `import { Button, CATEGORIES, Kbd, Logo, Select, ThemeToggle, useCommandPaletteShortcut } from "@jplimack/styles";` (`Input` removed; Biome wraps it one name per line). The `react` import already has `lazy`, `Suspense`, `useEffect` and `useState`: leave it.
   - Right after the `ThemePickerPage` lazy declaration (before `const PREVIEW_WIDTHS`): `const GallerySearch = lazy(() => import("./search/search-palette.tsx").then((module) => ({ default: module.GallerySearch })));`.
   - In `App`, replace the line `const [query, setQuery] = useState("");` with:
     ```tsx
     const search = useCommandPaletteShortcut();
     const [searchMounted, setSearchMounted] = useState(false);
     useEffect(() => {
       if (search.open) setSearchMounted(true);
     }, [search.open]);
     ```
   - Delete the `const needle = …` line and the `const components = index.components.filter(…);` statement after it (with the blank line that follows).
   - Replace the sidebar `<Input type="search" … />` element with `<Button variant="outline" tone="neutral" size="sm" aria-keyshortcuts="Meta+K Control+K" onClick={() => { setSearchMounted(true); search.onOpenChange(true); }}>Search <Kbd>⌘K</Kbd></Button>`, and change `<Navigation route={path} components={components} />` to `<Navigation route={path} components={index.components} />`.
   - After the `{editorOpen ? (…ThemeEditor…) : null}` block, before the closing `</div>` of `g-shell`: `{searchMounted ? <Suspense fallback={null}><GallerySearch open={search.open} onOpenChange={search.onOpenChange} components={index.components} /></Suspense> : null}`.
7. `gallery.css`, appended at the end: `.g-search__row { display: flex; justify-content: space-between; gap: var(--jp-space-3); inline-size: 100%; }` and `.g-search__hint { color: var(--jp-color-fg-muted); font-size: var(--jp-text-xs); white-space: nowrap; }`. Tokens only; no new colours.
8. `tools/gallery-budget.ts`: add `"search-palette",` as the last entry of `GALLERY_RULES.lazyChunks` (after `"dialog.playground",`). Before step 6, `make gallery-budget` fails with `error: lazy chunk search-palette was not emitted`; after it, it passes.
9. Gates: `make generate` (no diff in generated files), `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so in the report).
10. Pitfalls: the palette renders in a portal: query with `screen`, not `container`. Do not put `"use client"` in gallery files.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
