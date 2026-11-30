---
id: T-0013
title: Page DataTable with the shared Pagination component
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/data-table, packages/styles/manifest.generated.json]
reuses: []
profile: ""
relates_to: [T-0201]
derived_from: "tasks/backlog/m1/T-0013 draft: DataTable pages with the shared Pagination component instead of its built-in pager"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
A DataTable user jumps straight to any page with the same numbered Pagination control the rest of the library uses.

## Out of scope
- Changing `Pagination` itself (`components/pagination/*`): it is used as is.
- Link-mode paging (`getHref`) for DataTable: DataTable pages client-side state only.
- Server-side paging (row count from the server): not supported today and not added here.
- Moving the page-size select into Pagination: it stays DataTable's own control.
- Visual-regression baselines for data-table: T-0201 takes them, and depends on this task, so
  `tools/visual/` does not exist when this task is built and no baseline is updated here.

## Acceptance criteria
- AC1. Given 7 members with `defaultPagination={{ pageIndex: 0, pageSize: 3 }}`, when DataTable
  renders, then exactly one navigation landmark exists inside the DataTable root, it is named
  "Pagination", and it contains buttons named "Page 1", "Page 2" and "Page 3", where "Page 1" has
  `aria-current="page"` and "Previous page" is disabled.
- AC2. Given the same table and an `onPaginationChange` spy, when the user clicks "Page 3", then the
  first column shows only "Sofia Reyes", the text "Page 3 of 3" is shown, "Next page" is disabled, and
  the spy was last called with `{ pageIndex: 2, pageSize: 3 }`.
- AC3. Given the same table on page 1, when the user clicks "Next page" twice and then "Previous page",
  then "Page 2 of 3" is shown and "Page 2" has `aria-current="page"`.
- AC4. Given `labels={{ pagination: "Seiten", previousPage: "Zurück", nextPage: "Weiter", pageButton: (page) => \`Seite ${page}\` }}`,
  when DataTable renders with 7 rows and page size 3, then the landmark is named "Seiten" and buttons
  named "Zurück", "Weiter", "Seite 1", "Seite 2" and "Seite 3" exist (the test also keeps the existing
  `selectAll` and `pageStatus` overrides and their assertions).
- AC5. Given `paginated={false}`, when DataTable renders, then no navigation landmark exists inside
  the DataTable root and no button named "Page 1" exists. Positive control: AC1, same query
  (`within(container).queryAllByRole("navigation")`), finds one.
- AC6. Given the same paged table with `searchable`, when the user clicks "Next page" and then types
  "platform" into the search box (3 matching rows, one page), then "Page 1 of 1" is shown, "Page 1"
  has `aria-current="page"`, and "Previous page" and "Next page" are both disabled.

## Cases not decided here
None: a single page is AC6; zero rows after filtering shows the existing no-results state with
`pageCount` clamped to 1 (`Math.max(1, table.getPageCount())`), so it is the single-page case; many
pages with ellipses are decided and tested by
Pagination (`pagination.test.tsx`, `getPaginationRange`); `virtualize` already turns paging off
(existing test "keeps the header sticky and does not render a pager").

## Tests to write first
All in `packages/styles/src/components/data-table/data-table.test.tsx`, vitest project `styles`,
`make test FILTER=data-table`. AC1, AC2, AC3, AC5 and AC6 are in `describe("DataTable paging")`; AC4
is the existing test in `describe("DataTable empty and loading states")`. "Inside the DataTable root" means
`within(container)` with `const { container } = render(...)`; the test renders nothing else.
`paged` is the describe block's existing `const paged = { pageIndex: 0, pageSize: 3 };`. Write AC1 first.
- AC1 — new `shows numbered page buttons in one Pagination landmark` — asserts
  `within(container).getAllByRole("navigation")` has length `1`, that landmark has accessible name
  `"Pagination"` (`toHaveAccessibleName("Pagination")`), buttons named `"Page 1"`, `"Page 2"`,
  `"Page 3"` exist, `"Page 1"` has `toHaveAttribute("aria-current", "page")`, and the button named
  `"Previous page"` is `toBeDisabled()`. Fails before because no button is named "Page 1".
- AC2 — new `jumps to a page when its number is clicked` — renders with
  `onPaginationChange={onPaginationChange}` (`vi.fn()`), clicks `"Page 3"`, asserts
  `names()` equals `["Sofia Reyes"]`, `screen.getByText("Page 3 of 3")` is in the document,
  `"Next page"` is `toBeDisabled()`, and
  `expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 2, pageSize: 3 })`. Fails before
  because no button is named "Page 3".
- AC3 — rewrite the existing `moves forward and back with the pager buttons`: click `"Next page"` twice
  and `"Previous page"` once (keeping its `names()` assertions after each click), then assert
  `screen.getByText("Page 2 of 3")` is in the document and `"Page 2"` has
  `toHaveAttribute("aria-current", "page")`. Fails before because no button is named "Next page".
- AC4 — rewrite the existing `translates built-in strings through labels` (it stays in
  `describe("DataTable empty and loading states")`, where `paged` is not in scope): add
  `defaultPagination={{ pageIndex: 0, pageSize: 3 }}` and set `labels` to
  `{ selectAll: "Alle auswählen", pagination: "Seiten", previousPage: "Zurück", nextPage: "Weiter", pageButton: (page) => \`Seite ${page}\`, pageStatus: (page, count) => \`Seite ${page} von ${count}\` }`;
  assert the checkbox named `"Alle auswählen"`, `screen.getByRole("navigation", { name: "Seiten" })`,
  buttons named `"Zurück"`, `"Weiter"`, `"Seite 1"`, `"Seite 2"`, `"Seite 3"`, and the text
  `"Seite 1 von 3"`. Fails before because `pageButton` is not a `DataTableLabels` key (type error
  under `make typecheck`) and no button is named "Seite 1".
- AC5 — extend the existing `shows every row and no pager when paging is off`: take `container`
  from `render`, assert `within(container).queryAllByRole("navigation")` has length `0` and
  `screen.queryByRole("button", { name: "Page 1" })` is `null`. This is a regression guard: it passes
  before the work (today's pager is also omitted when unpaged); its positive control is AC1's same
  query, which fails before.
- AC6 — extend the existing `returns to the first page when a filter changes the result set`: change
  its click to `{ name: "Next page" }` and, after the existing assertions, assert `"Page 1"` has
  `toHaveAttribute("aria-current", "page")` and both `"Previous page"` and `"Next page"` are
  `toBeDisabled()`. Fails before because no button is named "Next page".
- Also change every remaining `{ name: "Next" }` / `{ name: "Previous" }` query in the file to
  `{ name: "Next page" }` / `{ name: "Previous page" }`: in `starts on the first page and shows the page
  status` and in `selects only the rows on the current page with the header checkbox`.

## Provides
- `DataTableLabels.pageButton: (page: number) => string`, default `` (page) => `Page ${page}` `` —
  accessible name of a page-number button (AC4).
- DataTable's pager renders `Pagination` (`components/pagination/pagination.tsx`) with
  `size="sm"`, `count={pageCount}`, `page={pagination.pageIndex + 1}`,
  `onPageChange={(page) => table.setPageIndex(page - 1)}`, `aria-label={labels.pagination}`,
  `previousLabel={labels.previousPage}`, `nextLabel={labels.nextPage}`,
  `pageLabel={labels.pageButton}`.
- Guarantee: one navigation landmark per paged DataTable (AC1), none when unpaged (AC5); with one
  page, "Page 1" is current and both end buttons are disabled (AC6).

## Relies on
None: Pagination, Select and the TanStack table model already exist in the source tree.

## Contract
Breaking change (invariant "Semver through conventional commits"); ship as
`feat(data-table)!: page with the shared Pagination component` with a `BREAKING CHANGE:` footer that
lists:
- the pager root is now `<div class="jp-data-table__pager">` (was `<nav>`); the navigation landmark is
  the nested `nav.jp-pagination`;
- class `jp-data-table__page-buttons` is removed;
- `labels.previousPage` and `labels.nextPage` are now the accessible names of icon buttons, and their
  defaults change from "Previous"/"Next" to "Previous page"/"Next page";
- new optional label `pageButton`.
Unchanged: every prop of `DataTableProps`, the `pagination`/`defaultPagination`/`onPaginationChange`
shapes, `labels.pagination`, `labels.pageStatus`, `labels.pageSize`, classes
`jp-data-table__pager`, `jp-data-table__page-size`, `jp-data-table__page-size-label` and
`jp-data-table__page-status`.

## Measurement
- Size: `make pack-check` must still pass; Pagination is already in the main entry, so the main
  entry's module graph grows by at most a few hundred bytes (the import edge) and the bundled
  stylesheet shrinks by the removed `.jp-data-table__page-buttons` selector.
- Benchmark: none (no hot path).
- Eval gate: None: not a retrieval change.

## Telemetry
None: a UI library emits none.

## Fixtures
The existing `members` (7 rows) and `columns` fixtures at the top of `data-table.test.tsx`. No new
fixture.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `components/data-table/data-table.tsx` (pager JSX near the end of `DataTableRender`, labels
   near the top), `data-table.css` (`.jp-data-table__pager` block), `data-table.test.tsx`
   (`describe("DataTable paging")`), `data-table.meta.ts`, and `components/pagination/pagination.tsx`
   for its props.
2. Write/modify the tests above; run `make test FILTER=data-table`; confirm they fail for the stated
   reasons.
3. In `data-table.tsx`: add `pageButton` to `DataTableLabels` (JSDoc: "Accessible name of a page-number
   button, given the one-based page.") and to `DEFAULT_LABELS`; change the defaults of
   `previousPage`/`nextPage` to "Previous page"/"Next page" and their JSDoc to "Accessible name of the
   previous-page button." / "Accessible name of the next-page button."; change the JSDoc of
   `pageStatus` to "Status text beside the paging control, given the one-based page and the page
   count."
4. Replace the pager JSX. The opening tag
   `<nav className="jp-data-table__pager" aria-label={labels.pagination}>` becomes
   `<div className="jp-data-table__pager">` and its closing `</nav>` becomes `</div>`. Keep the
   `jp-data-table__page-size` `<div>` and the `jp-data-table__page-status` `<span>` exactly as they
   are, in that order. Delete the whole `<div className="jp-data-table__page-buttons">` element (both
   `Button`s inside it) and put in its place:
   ```tsx
   <Pagination
     size="sm"
     count={pageCount}
     page={pagination.pageIndex + 1}
     onPageChange={(page) => table.setPageIndex(page - 1)}
     aria-label={labels.pagination}
     previousLabel={labels.previousPage}
     nextLabel={labels.nextPage}
     pageLabel={labels.pageButton}
   />
   ```
   Add `import { Pagination } from "../pagination/pagination.tsx";` in sorted position. Remove
   `ChevronLeftIcon` and `ChevronRightIcon` from the icons import (keep `ChevronDownIcon`,
   `ChevronsUpDownIcon`, `ChevronUpIcon`) and remove the `Button` import (the old pager was its only
   use, checked 2026-11-29).
5. In `data-table.css`: change the selector list `.jp-data-table__page-size, .jp-data-table__page-buttons`
   to `.jp-data-table__page-size` alone. Nothing else changes; the pager stays a wrapping flex row
   aligned to the end: rows-per-page select, "Page 2 of 3", then the Pagination control.
6. In `data-table.meta.ts`: add `"Pagination"` to `related`, and an `a11y` line: "Paging controls are a
   Pagination landmark named by `labels.pagination`; page buttons are named by `labels.pageButton` and
   the current page carries aria-current."
7. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make lint` (unsandboxed).
8. Browser check, `make gallery` → http://localhost:5173/#/components/data-table. Look at the pager
   row under the first example's table, `InvoicesWithSearchAndSelection` (12 invoices, 5 per page,
   `.jp-data-table__pager`). At desktop width it is one
   row, end-aligned: "Rows per page" select, "Page 1 of 3", then the `nav.jp-pagination` control; at
   the 375 px preview width it wraps onto two lines with no overlap. The control's buttons are the
   same height as the `sm` select. In light: the "Page 1" button has the solid accent fill with
   light text and every other control (previous, other page numbers, next) has no fill and dark text;
   "Previous page" is dimmed as disabled. In dark (ThemeToggle in the top bar): the same layout, the
   "Page 1" button has the solid accent fill, the others have no fill and light text on the dark
   surface. Tab through in either scheme: the select, then "Page 1", "Page 2", "Page 3"
   and "Next page" ("Previous page" is disabled and skipped), each with
   a visible focus ring.
9. Pitfalls (component contract): `useDefaults("Pagination")` inside Pagination means an app's
    `StylesProvider` defaults for Pagination now also apply inside DataTable — intended, mention it in
    the commit body (commit only with the owner's go-ahead; without it, leave the change uncommitted
    and say so in the report). Do not nest two `<nav>` elements (that is why the wrapper becomes a `div`).
    Popups (the page-size select) are invisible to the axe suite; the existing select test covers it.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 9ec7016, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
