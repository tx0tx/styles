---
id: T-0309
title: Add the searchable resource list page recipe
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0030
implements: []
depends_on: [T-0303, T-0305, T-0310]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/resource-list.recipe.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304, T-0013]
derived_from: "T-0030 draft — 'and more': the list page most apps need"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
An agent can start a list page of records (search, status filter, table, empty result, paging) from a tested recipe.

## Out of scope
- DataTable's own pagination wiring — T-0013 (owned by another slice); this recipe uses `DataTable`'s `defaultPagination` as it exists today.
- A detail page — not planned.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `resource-list`, title "Resource list", and its `components` include `PageHeader`, `SearchInput`, `Select`, `DataTable`, `Badge`, `Avatar` and `EmptyState`.
- AC2. Given the generated suites, then the recipe renders on the server, on the client with zero axe violations, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, when "zzz" is typed into the search, then the table body shows the `EmptyState` titled "No projects match" and no project row, and clicking its "Reset filters" button empties the search and shows five project rows again (the first page). Positive control: typing "atlas" instead leaves exactly one project row, whose first cell is "Atlas".
- AC4. Given the rendered recipe, when "ADA" is typed into the search, then exactly the two projects owned by "Ada Lovelace" (Atlas and Ember) are shown: matching is case-insensitive and covers the owner as well as the name.

## Cases not decided here
- Filtering while on page 2: the recipe passes `defaultPagination` and does not reset the page index; what DataTable shows then is DataTable's behaviour (its pager is reworked by T-0013), not this recipe's.
- The Status filter is not exercised by a test here: Select's popup behaviour is owned by Select's own tests; the recipe's filter is the one-line comparison in Build notes 4.

## Tests to write first
- AC1 — add the row `"resource-list": ["PageHeader", "SearchInput", "Select", "DataTable", "Badge", "Avatar", "EmptyState"]` to `EXPECTED_COMPONENTS` in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`) — T-0303's "every recipe uses at least its expected components" then asserts the `resource-list` recipe's `components` contain each of the seven names; fails until done because T-0303's "every row has a recipe" check finds no manifest recipe with slug `resource-list`.
- AC2 — T-0303's per-recipe `describe.each(manifest.recipes)` cases for `resource-list`: `renderToString(<ResourceListPage />)` is not `""`, `axeViolations(container)` equals `[]`, and in `packages/mcp/src/recipes.test.ts` `validateUsage(manifest, recipe.code)` has `issues` equal to `[]`, `unparsed` equal to `[]` and a non-empty `checked`. No test is written here; before the work no `resource-list` case exists and the AC1 row fails.
- AC3 — "the resource list filters to an empty state and back" — new test in `packages/styles/src/recipes/recipes.test.tsx` with `userEvent` (named import from `@testing-library/user-event`) — `render(<ResourceListPage />)` imported from `./resource-list.recipe.tsx`; `const search = screen.getByRole("searchbox", { name: "Search projects" })`; a helper `const projectRows = () => [...container.querySelectorAll("tbody tr")].filter((row) => row.querySelector("td")?.getAttribute("colspan") === null)`; types `atlas`, asserts `projectRows()` has length `1` and its first `td` has text `"Atlas"`; clears the field with `user.clear(search)`, types `zzz`, asserts `screen.getByRole("heading", { name: "No projects match" })` is present and `projectRows()` has length `0`; clicks `screen.getByRole("button", { name: "Reset filters" })`, asserts `search` has value `""` and `projectRows()` has length `5` — fails until done because `./resource-list.recipe.tsx` does not exist. The empty state's action is named "Reset filters", not "Clear search", because SearchInput's own clear button is already named "Clear search".
- AC4 — "the resource list search matches owners case-insensitively" — same file — types `ADA`, asserts the first cells of `projectRows()` are exactly `["Atlas", "Ember"]` — fails for the same reason.

## Provides
- `packages/styles/src/recipes/resource-list.recipe.tsx` exporting `ResourceListPage`; entry `{ slug: "resource-list", title: "Resource list", description: "A searchable, filterable table of records with status badges, owners, an empty result and paging." }`.

## Relies on
- T-0303 — recipe convention, `recipes.meta.ts`, `EXPECTED_COMPONENTS`, generated suites.
- T-0305 — gallery route for the browser check.
- T-0310 — `lucide-react` devDependency and the icon rule (the "New project" button icon).
- None of the three provides DataTable, SearchInput, Select, EmptyState or Avatar: they exist today in `packages/styles/src/components/` with the props named in Build notes.

## Contract
None: manifest data only.

## Measurement
- Size: ~6 kB more in the manifest; no budget.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
Ten sample projects in the file.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read the DataTable examples `InvoicesWithSearchAndSelection` and `EmptyInvoices` (its `empty` prop) in `packages/styles/src/components/data-table/data-table.examples.tsx`, the Select-in-Field wiring in `apps/gallery/src/docs/examples/settings-section.tsx`, and the `partDocs` of SearchInput, Select, EmptyState, Avatar, Inline and PageHeader in `packages/styles/manifest.generated.json`. DataTable already renders in jsdom without observer stubs (its examples pass the generated suite), so the test adds none.
2. Imports: `useState` from `react`; `PlusIcon` from `lucide-react`; `Avatar`, `Badge`, `Button`, `Container`, `DataTable`, `EmptyState`, `Field, FieldLabel`, `Inline`, `PageHeader`, `SearchInput`, `Select`, `Stack`, each from `../components/<slug>/<slug>.tsx`.
3. Module-level constants between the imports and the function:
   ```tsx
   const PROJECTS = [
     { id: "atlas", name: "Atlas", owner: "Ada Lovelace", status: "Active", updated: "2026-11-27" },
     { id: "beacon", name: "Beacon", owner: "Grace Hopper", status: "Paused", updated: "2026-11-20" },
     { id: "cobalt", name: "Cobalt", owner: "Alan Turing", status: "Active", updated: "2026-11-26" },
     { id: "delta", name: "Delta", owner: "Katherine Johnson", status: "Archived", updated: "2026-09-14" },
     { id: "ember", name: "Ember", owner: "Ada Lovelace", status: "Active", updated: "2026-11-25" },
     { id: "fjord", name: "Fjord", owner: "Margaret Hamilton", status: "Paused", updated: "2026-11-02" },
     { id: "granite", name: "Granite", owner: "Alan Turing", status: "Archived", updated: "2026-08-30" },
     { id: "harbor", name: "Harbor", owner: "Grace Hopper", status: "Active", updated: "2026-11-28" },
     { id: "iris", name: "Iris", owner: "Katherine Johnson", status: "Active", updated: "2026-11-18" },
     { id: "juniper", name: "Juniper", owner: "Margaret Hamilton", status: "Paused", updated: "2026-10-21" },
   ];

   const STATUS_OPTIONS = [
     { value: "all", label: "All" },
     { value: "Active", label: "Active" },
     { value: "Paused", label: "Paused" },
     { value: "Archived", label: "Archived" },
   ];
   ```
   Only Atlas and Ember have an owner containing "ada" (AC4), and only Atlas contains "atlas" (AC3).
4. `export function ResourceListPage()`:
   ```tsx
   const [query, setQuery] = useState("");
   const [status, setStatus] = useState("all");
   const needle = query.trim().toLowerCase();
   const rows = PROJECTS.filter(
     (project) =>
       (status === "all" || project.status === status) &&
       (project.name.toLowerCase().includes(needle) || project.owner.toLowerCase().includes(needle)),
   );
   const reset = () => {
     setQuery("");
     setStatus("all");
   };
   ```
   Returns `<Container size="lg">` > `<Stack gap="6">` holding, in order:
   - `<PageHeader title="Projects" description="Everything your team is working on." actions={<Button startIcon={<PlusIcon size="1em" aria-hidden />}>New project</Button>} />`;
   - `<Inline gap="3" align="end">` holding `<SearchInput aria-label="Search projects" value={query} onValueChange={setQuery} onClear={() => setQuery("")} />` and `<Field>` with the render function `{(control) => (<><FieldLabel>Status</FieldLabel><Select {...control} items={STATUS_OPTIONS} value={status} onValueChange={(value) => setStatus(value ?? "all")} /></>)}`;
   - `<DataTable caption="Projects" data={rows} getRowId={(row) => row.id} defaultPagination={{ pageIndex: 0, pageSize: 5 }} empty={<EmptyState headingLevel={2} title="No projects match" description="Try a different name or status." action={<Button variant="outline" onClick={reset}>Reset filters</Button>} />} />`, plus the `columns` prop written inline:
     ```tsx
     columns={[
       { id: "name", header: "Name", accessor: "name" },
       {
         id: "owner",
         header: "Owner",
         accessor: "owner",
         cell: ({ row }) => (
           <Inline gap="2">
             <Avatar name={row.owner} size="sm" aria-hidden />
             <span>{row.owner}</span>
           </Inline>
         ),
       },
       {
         id: "status",
         header: "Status",
         accessor: "status",
         cell: ({ row }) => (
           <Badge
             tone={row.status === "Active" ? "success" : row.status === "Paused" ? "warning" : "neutral"}
           >
             {row.status}
           </Badge>
         ),
       },
       { id: "updated", header: "Updated", accessor: "updated" },
     ]}
     ```
     `headingLevel={2}` keeps the empty state's heading directly under the page's `h1`; the Avatar is `aria-hidden` because the owner's name is written beside it. DataTable shows `empty` whenever `data` is empty, so the filtered `rows` drive it.
5. Register `{ slug: "resource-list", title: "Resource list", description: "A searchable, filterable table of records with status badges, owners, an empty result and paging." }` in `packages/styles/src/recipes/recipes.meta.ts`, keeping the array sorted by `slug`.
6. Browser check: `make gallery`, open `#/docs/recipes/resource-list`, "Preview" tab, at Full width, Tablet and Phone. In light: the search field and the Status select sit on one line at Full width and wrap onto two lines at Phone width; the table shows five rows and a pager to page 2; typing "zzz" shows the "No projects match" empty state inside the table frame and "Reset filters" brings the rows back; choosing "Paused" in Status leaves Beacon, Fjord and Juniper; the page never scrolls sideways (the table scrolls inside its frame). In dark: the same layout, the table and toolbar surfaces are dark with light text, the status badges stay distinguishable (green, amber, grey), and the avatars' initials remain legible.
7. Gates: `make generate`, `make generate-check` (after staging), `make typecheck`, `make test FILTER=recipes`, `make test`, `make gallery-build`, `make lint` (unsandboxed).
