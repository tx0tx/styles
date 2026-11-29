---
id: T-0372
title: Search the whole gallery from a ⌘K palette
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0040
implements: []
depends_on: [T-0350, T-0353, T-0370, T-0371]
awaits: []
lanes: []
touches: [apps/gallery/src/search/search-index.ts, apps/gallery/src/search/search-index.test.ts, apps/gallery/src/search/search-palette.tsx, apps/gallery/src/search/search-palette.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/gallery.css, tools/gallery-budget.ts]
reuses: [T-0370, T-0353]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): '⌘K search built on the library's own CommandPalette over components, docs pages, tokens and brand pages'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A developer reaches any component, docs page, brand page or token by pressing ⌘K (or Ctrl+K), typing part of its name and pressing Enter.

## Out of scope
- Searching descriptions, props or example code: not planned; items match on value and keywords only (cmdk's fuzzy scorer over long descriptions matches almost anything).
- Collapsible sidebar sections: T-0373. Landing page: T-0374.
- Changes to the library's `CommandPalette`: none; the gallery uses it as a consumer would.

## Decisions made here
- The sidebar's "Filter components" field is removed; a "Search" button that opens the palette takes its place (the palette's a11y notes require a visible opener).
- Groups, in order: **Pages** (docs, explore, foundations, brand book), **Components** (by name), **Tokens** (in token-file order). Tokens appear only once the search has at least `TOKEN_QUERY_MIN = 2` characters, so an empty palette lists about 155 entries (14 pages and 141 components), not 400 (with the 245 tokens).
- Item fields: pages `{ value: page.path, label: page.label, hint: <section>, keywords: [page.label] }` with sections `Docs`, `Explore`, `Foundations`, `Brand book`; components `{ value: componentPath(slug), label: name, hint: categoryLabel(category), keywords: [name, slug, category] }`; tokens `{ value: `/foundations/tokens?q=${name}`, label: cssVar, hint: group, keywords: [name, group] }`.
- Choosing an item sets `window.location.hash` to `href(item.value)` and closes the palette; reopening starts with an empty search.

## Acceptance criteria
- AC1. Given two `ComponentSummary` entries (`Dialog`/`dialog`/`overlays`, `Button`/`button`/`actions`) and two `TokenRecord`s (`color-bg` group `color`, `radius-md` group `radius`), when `buildSearchIndex(components, tokens)` runs, then it returns exactly three groups headed `Pages`, `Components`, `Tokens`: Pages holds one item per `SitePage` of `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `BRAND_PAGES` in that order with the page fields above; Components is `[{ value: "/components/button", label: "Button", hint: "Actions", keywords: ["Button", "button", "actions"] }, { value: "/components/dialog", label: "Dialog", hint: "Overlays", keywords: ["Dialog", "dialog", "overlays"] }]`; Tokens is `[{ value: "/foundations/tokens?q=color-bg", label: "--jp-color-bg", hint: "color", keywords: ["color-bg", "color"] }, { value: "/foundations/tokens?q=radius-md", label: "--jp-radius-md", hint: "radius", keywords: ["radius-md", "radius"] }]`.
- AC2. Given no components and no tokens, when `buildSearchIndex([], [])` runs, then it returns only the `Pages` group (empty groups are omitted).
- AC3. Given `<SearchPalette open groups={buildSearchIndex(fixtureComponents, fixtureTokens)} onNavigate={onNavigate} onOpenChange={onOpenChange} />` with an empty search, when it renders, then no option whose accessible name starts with `--jp-color-bg` exists. Positive control: after typing `co` (two characters) that option appears.
- AC4. Given the same palette, when the user types `dialog` and clicks the option whose accessible name starts with `Dialog` (not `AlertDialog`), then `onNavigate` is called exactly once with `/components/dialog` and `onOpenChange` is called with `false`.
- AC5. Given the search `zzzz`, when the palette renders, then the text `Nothing matches that search.` is shown and no element with role `option` exists.
- AC6. Given the dev gallery (http://localhost:5173), when ⌘K (macOS) or Ctrl+K is pressed on `#/docs/getting-started`, or the sidebar's Search button is clicked, then the palette opens with focus in the search field; typing `tok`, then Enter on the Tokens page entry, navigates to `#/foundations/tokens`; typing `color-bg` and choosing `--jp-color-bg` opens `#/foundations/tokens?q=color-bg` with the filter set. Checked in light and in dark, at 1280 px and 375 px wide: the dialog sits centred, its surface and text follow the scheme (light: paper surface, dark ink text; dark: dark surface, light text), hints are muted and right-aligned, nothing overflows horizontally. `make gallery-budget` passes with `search-palette` in `lazyChunks`.

## Cases not decided here
- Two items with the same value: impossible; paths are unique (T-0370 AC1) and slugs and token names are unique in their manifests.
- A search of exactly one character: tokens stay hidden (rule above); covered by AC3's two-character control.
- Ranking ties: left to cmdk's scorer; not specified.

## Tests to write first
- AC1 — `groups pages, components and tokens with paths and hints` — `apps/gallery/src/search/search-index.test.ts`, vitest project `docs`, `make test FILTER=search-index` — `expect(buildSearchIndex(components, tokens)).toEqual([{ heading: "Pages", items: expectedPages }, { heading: "Components", items: [...] }, { heading: "Tokens", items: [...] }])` with the literals from AC1 and `expectedPages` built in the test from the four imported lists (`DOCS_PAGES.map((page) => ({ value: page.path, label: page.label, hint: "Docs", keywords: [page.label] }))`, and the same for the other three with their hints); fails because `./search-index.ts` does not exist.
- AC2 — `omits empty groups` — same file — `expect(buildSearchIndex([], []).map((group) => group.heading)).toEqual(["Pages"])`.
- AC3 — `hides tokens until two characters are typed` — `apps/gallery/src/search/search-palette.test.tsx`, vitest project `docs` — `expect(screen.queryByRole("option", { name: /^--jp-color-bg/ })).toBeNull()`, then `await userEvent.type(screen.getByRole("combobox"), "co")` and `expect(await screen.findByRole("option", { name: /^--jp-color-bg/ })).toBeInTheDocument()`; fails because `./search-palette.tsx` does not exist.
- AC4 — `navigates to the chosen item and closes` — same file — type `dialog`, `await userEvent.click(screen.getByRole("option", { name: /^Dialog/ }))` (click rather than Enter, so cmdk's ranking between Dialog and AlertDialog does not matter), `expect(onNavigate).toHaveBeenCalledTimes(1)`, `expect(onNavigate).toHaveBeenCalledWith("/components/dialog")`, `expect(onOpenChange).toHaveBeenCalledWith(false)`.
- AC5 — `says when nothing matches` — same file — type `zzzz`; `expect(screen.getByText("Nothing matches that search.")).toBeInTheDocument()` and `expect(screen.queryAllByRole("option")).toEqual([])`.
- AC6 — append `search-palette` to `GALLERY_RULES.lazyChunks` first; `make gallery-budget` fails with `error: lazy chunk search-palette was not emitted` until the palette is lazy; then the browser check, recorded in the report.

## Provides
- `apps/gallery/src/search/search-index.ts`:
  - `export interface SearchItem { value: string; label: string; hint: string; keywords: string[] }`
  - `export interface SearchGroup { heading: string; items: SearchItem[] }`
  - `export const TOKEN_QUERY_MIN = 2`
  - `export function buildSearchIndex(components: ComponentSummary[], tokens: TokenRecord[]): SearchGroup[]`
- `apps/gallery/src/search/search-palette.tsx`:
  - `export interface SearchPaletteProps { open: boolean; onOpenChange: (open: boolean) => void; groups: SearchGroup[]; onNavigate: (path: string) => void }`
  - `export function SearchPalette(props: SearchPaletteProps)` — pure, tested.
  - `export function GallerySearch({ open, onOpenChange, components }: { open: boolean; onOpenChange: (open: boolean) => void; components: ComponentSummary[] })` — imports `@jplimack/styles/tokens.json`, memoises `buildSearchIndex`, navigates with `window.location.hash = href(path)`; loaded lazily by the gallery shell.
- In the gallery shell (`App`): `useCommandPaletteShortcut()`; a sidebar `Button` (`variant="outline"`, `tone="neutral"`, `size="sm"`, `aria-keyshortcuts="Meta+K Control+K"`) labelled `Search` with `<Kbd>⌘K</Kbd>` in place of the filter field; the palette mounts on first open and stays mounted.

## Relies on
- T-0353 — `ComponentSummary` and `ManifestIndex` from `apps/gallery/src/manifest-index.ts`, and the shell's `index` from `virtual:jp-manifest-index`.
- T-0370 — `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `BRAND_PAGES` (`readonly SitePage[]`), `categoryLabel(category: Category): string`, `componentPath(slug: string): string` from `apps/gallery/src/site-map.ts`.
- T-0371 — route form `/foundations/tokens?q=<token name>` handled by `Page`, and the `docs` vitest alias for `@jplimack/styles/tokens.json`.
- T-0350 — `GALLERY_RULES.lazyChunks`, `make gallery-budget` and the ratchet rule.

## Contract
None: gallery-internal; uses only public library exports (`CommandPalette`, `CommandPaletteInput`, `CommandPaletteList`, `CommandPaletteEmpty`, `CommandPaletteGroup`, `CommandPaletteItem`, `useCommandPaletteShortcut`, `Button`, `Kbd`, `TokenRecord`).

## Measurement
- Benchmark: None: about 400 items in cmdk is well within its range.
- First load: `make gallery-budget`, with the before figure printed by the AC6 run that fails on the missing chunk. The shell now imports `useCommandPaletteShortcut` from the library entry it already imports, so the expected growth is under 20_000 bytes. When the initial JavaScript check fails by up to 20_000 bytes, raise `initialJs` once by the ratchet rule and record the before and after figures in the commit message; when it fails by more, stop and report the figures instead.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline literals in both test files: `ComponentSummary[]` (the index test: Dialog and Button as in AC1; the palette test: `Dialog`/`dialog`/`overlays`, `AlertDialog`/`alert-dialog`/`overlays`, `Button`/`button`/`actions`, `Input`/`input`/`forms`), and two `TokenRecord`s: `{ name: "color-bg", cssVar: "--jp-color-bg", tier: "semantic", group: "color", value: "light-dark(white, black)", description: "Page background." }` and `{ name: "radius-md", cssVar: "--jp-radius-md", tier: "primitive", group: "radius", value: "0.5rem", description: "Default corner radius." }`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `packages/styles/src/components/command-palette/command-palette.tsx` (props; `CommandPaletteItem`'s `value`/`keywords`/`onSelect`, and `closeOnSelect` defaulting to `true`, which closes through `onOpenChange(false)`), its `command-palette.examples.tsx` (`ThemeCommands`, the pattern for `value` + `keywords`), and its test (the `scrollIntoView` and `ResizeObserver` stubs to copy into `search-palette.test.tsx`).
2. `search-index.ts`: `import type { TokenRecord } from "@jplimack/styles";`, `import type { ComponentSummary } from "../manifest-index.ts";`, and the site-map imports. Components are sorted with `[...components].sort((a, b) => a.name.localeCompare(b.name))`. Drop a group whose `items` is empty.
3. `SearchPalette` holds `const [query, setQuery] = useState("");` and renders `<CommandPalette open={open} onOpenChange={(next) => { if (!next) setQuery(""); onOpenChange(next); }} label="Search the gallery">`, `<CommandPaletteInput value={query} onValueChange={setQuery} placeholder="Search components, docs and tokens…" />`, `<CommandPaletteList>` with `<CommandPaletteEmpty>Nothing matches that search.</CommandPaletteEmpty>` then one `<CommandPaletteGroup key={group.heading} heading={group.heading}>` per group (skip the `Tokens` group while `query.trim().length < TOKEN_QUERY_MIN`), each item `<CommandPaletteItem key={item.value} value={item.value} keywords={item.keywords} onSelect={onNavigate}><span className="g-search__row"><span>{item.label}</span><span className="g-search__hint">{item.hint}</span></span></CommandPaletteItem>`.
4. `GallerySearch`: `const groups = useMemo(() => buildSearchIndex(components, tokens as TokenRecord[]), [components]);` and `<SearchPalette open={open} onOpenChange={onOpenChange} groups={groups} onNavigate={(path) => { window.location.hash = href(path); }} />`.
5. `gallery.css`: `.g-search__row { display: flex; justify-content: space-between; gap: var(--jp-space-3); inline-size: 100%; }` and `.g-search__hint { color: var(--jp-color-fg-muted); font-size: var(--jp-text-xs); white-space: nowrap; }`. Tokens only; no new colours.
6. `app.tsx`: remove the `query` state, the filtered `components` and the `Input` (and its import); pass `index.components` to `Navigation`. Add `useCommandPaletteShortcut` and `Kbd` to the `@jplimack/styles` import, `Suspense`, `lazy` and `useEffect` to the `react` import, and at module level `const GallerySearch = lazy(() => import("./search/search-palette.tsx").then((module) => ({ default: module.GallerySearch })));`. In `App`:
   ```tsx
   const search = useCommandPaletteShortcut();
   const [searchMounted, setSearchMounted] = useState(false);
   useEffect(() => {
     if (search.open) setSearchMounted(true);
   }, [search.open]);
   ```
   In the sidebar, where the `Input` was: `<Button variant="outline" tone="neutral" size="sm" aria-keyshortcuts="Meta+K Control+K" onClick={() => { setSearchMounted(true); search.onOpenChange(true); }}>Search <Kbd>⌘K</Kbd></Button>`. At the end of the shell: `{searchMounted ? <Suspense fallback={null}><GallerySearch open={search.open} onOpenChange={search.onOpenChange} components={index.components} /></Suspense> : null}`.
7. Append `search-palette` to `GALLERY_RULES.lazyChunks`.
8. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then AC6 in the browser.
9. Pitfalls: jsdom lacks `scrollIntoView`/`ResizeObserver` (stub locally in `beforeAll`). The palette renders in a portal: query with `screen`, not `container`. Do not put `"use client"` in gallery files.
