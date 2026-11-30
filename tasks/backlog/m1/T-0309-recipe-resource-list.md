---
id: T-0309
title: Add the searchable resource list page recipe
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: [T-0303, T-0305, T-0310]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/resource-list.recipe.tsx, packages/styles/src/recipes/resource-list.test.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304, T-0013]
derived_from: "the page-recipes draft of E-004 ('and more': the list page most apps need); ADR-0004, the manifest drives the gallery, the MCP server and the generated tests"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303, T-0305, T-0310]
---

## Outcome
An agent can start a list page of records (search, status filter, table, empty result, paging) from a tested recipe.

## Out of scope
- DataTable's pager: done in T-0013 (it pages with the shared Pagination component); this recipe only passes `defaultPagination`.
- A detail page: not planned.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `resource-list`, title "Resource list", and its `components` include `PageHeader`, `SearchInput`, `Select`, `DataTable`, `Badge`, `Avatar` and `EmptyState`.
- AC2. Given the generated suites, then the recipe renders on the server, on the client with zero axe violations, imports only public entry points, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, when "zzz" is typed into the search, then the table body shows the `EmptyState` titled "No projects match" and no project row, and clicking its "Reset filters" button empties the search and shows five project rows again (the first page). Positive control: typing "atlas" first leaves exactly one project row, whose first cell is "Atlas".
- AC4. Given the rendered recipe, when "ADA" is typed into the search, then exactly the two projects owned by "Ada Lovelace" (Atlas and Ember) are shown: matching is case-insensitive and covers the owner as well as the name.

## Cases not decided here
- Filtering while on page 2: the recipe passes `defaultPagination` and does not reset the page index; what DataTable shows then is DataTable's behaviour (T-0013), not this recipe's.
- The Status filter is not exercised by a test here: Select's popup behaviour is owned by Select's own tests; the recipe's filter is the one-line comparison in the recipe's `rows`.

## Tests to write first
- AC1: in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`), add the row `"resource-list": ["PageHeader", "SearchInput", "Select", "DataTable", "Badge", "Avatar", "EmptyState"],` to `EXPECTED_COMPONENTS` (`make fmt` wraps it onto one name per line). The existing per-recipe test "uses at least its expected components" then asserts `recipe.components` contains each of the seven names. Fails before: "recipes > has an expected-components row for every recipe" compares the sorted keys `["resource-list", "settings"]` with the manifest slugs `["settings"]`.
- AC2: no new test. The existing `describe.each(manifest.recipes)` cases in `recipes.test.tsx` ("renders on the server", "renders on the client without accessibility violations" with `axeViolations(container)` equal to `[]`, "imports only public entry points") and in `packages/mcp/src/recipes.test.ts` ("passes styles_validate_usage": `issues` and `unparsed` equal `[]`, `checked` non-empty) gain a `recipe resource-list` entry. Fails before: no such case exists, and the AC1 row fails as above.
- AC3: new file `packages/styles/src/recipes/resource-list.test.tsx`, test "the resource list filters to an empty state and back": typing `atlas` into `screen.getByRole("searchbox", { name: "Search projects" })` makes the first cells of the project rows equal `["Atlas"]`; after `user.clear` and typing `zzz`, `screen.getByRole("heading", { name: "No projects match" })` is found and the project rows have length `0`; after clicking "Reset filters", the search value is `""` and the project rows have length `5`. A project row is a `tbody tr` whose first `td` has no `colspan` (the empty state sits in a spanning cell). The empty state's action is named "Reset filters" because SearchInput's own clear button is already named "Clear search". Fails before: the import `./resource-list.recipe.tsx` does not resolve.
- AC4: same file, test "the resource list search matches owners case-insensitively": after typing `ADA`, the first cells of the project rows equal `["Atlas", "Ember"]`. Fails before: the same unresolved import.

## Provides
- `packages/styles/src/recipes/resource-list.recipe.tsx` exporting `ResourceListPage`; entry `{ slug: "resource-list", title: "Resource list", description: "A searchable, filterable table of records with status badges, owners, an empty result and paging." }`.

## Relies on
- T-0303: recipe convention, `recipes.meta.ts`, `EXPECTED_COMPONENTS`, the generated suites in `recipes.test.tsx` and `packages/mcp/src/recipes.test.ts`.
- T-0305: the gallery route `#/docs/recipes/<slug>`, for the browser check.
- T-0310: `lucide-react` devDependency and the icon rule (the "New project" button icon).
- DataTable (`empty`, `defaultPagination`, `getRowId`, inline `columns` with `cell`), SearchInput (`value`, `onValueChange`, `onClear`), Select (`items`, `value`, `onValueChange: (value: string | null) => void`), EmptyState (`headingLevel`, `title`, `description`, `action`) and Avatar exist today in `packages/styles/src/components/` with these props (checked in pre-flight).

## Contract
None: manifest data only.

## Measurement
- Gallery first load (`make gallery-budget`, gzip bytes of initial JavaScript): before 899_682 on the wave-4 tree (commit 7cf2774); with this recipe alone 901_869 (+2_187); with all four wave-5 recipes 908_882. Budget 910_000 (T-0437, unchanged by this task). Initial CSS stays 44_353 of 60_000.
- Eval gate: None: no eval applies to a UI recipe.

## Telemetry
None: a UI library emits none.

## Fixtures
Ten sample projects in the file; only Atlas and Ember have an owner containing "ada" (AC4), and only Atlas contains "atlas" (AC3).

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0303's `settings.recipe.tsx` (Select-in-Field wiring); the DataTable examples `InvoicesWithSearchAndSelection` and `EmptyInvoices` in `packages/styles/src/components/data-table/data-table.examples.tsx`.
- Pre-flight 2026-11-30 on a copy of commit 7cf2774 with all four wave-5 recipes applied exactly as written: `make generate` (resource-list `components` = Avatar, Badge, Button, Container, DataTable, EmptyState, Field, Inline, PageHeader, SearchInput, Select, Stack), `make typecheck`, `make test FILTER=recipes` (51 tests, including both tests below), `make test` (2451 tests), `make examples-check`, `make pack-check` and `make gallery-budget` passed. DataTable needs no extra observer stubs in jsdom. `make lint`, `make test-react18` and the browser check were not run.
- Changed in pre-flight: T-0013 is done, so its scope lines now say so; tests moved to their own file with a typed row helper; test names corrected to the ones T-0303 built; the recipe is written out in full.

## Merge notes
T-0306 (dashboard), T-0307 (landing-page), T-0308 (sign-in) and T-0309 (resource-list) are built in parallel worktrees. Each one's recipe file and test file are new and private to it; the only shared hand-edited files are `recipes.meta.ts` and the `EXPECTED_COMPONENTS` table in `recipes.test.tsx`, plus the generated `manifest.generated.json`.
- This task inserts its `recipes.meta.ts` entry directly before the `settings` entry (the line `  {` that precedes `    slug: "settings",`), and its `EXPECTED_COMPONENTS` row directly before the line `  settings: ["Card", "Field", "PageHeader", "Switch"],`. Order has no effect on behaviour: `tools/manifest.ts` sorts `manifest.recipes` by slug, and the test sorts the table's keys.
- dashboard, landing-page and resource-list all insert directly before `settings`, so git reports a conflict in those two places when the second and third of them merge. The lead resolves it by keeping every side's entry and row, in slug order (dashboard, landing-page, resource-list, settings, sign-in).
- `manifest.generated.json` is never merged by hand: the lead takes either side, runs `make generate`, then `make test FILTER=recipes` and `make gallery-budget` on the merged tree (pre-flight, all four merged: 51 recipe tests pass and the first load is 908_882 of 910_000 bytes).

## Build notes
1. Create `packages/styles/src/recipes/resource-list.recipe.tsx` with exactly this content (verified in pre-flight). `headingLevel={2}` keeps the empty state's heading under the page's `h1`; the Avatar is `aria-hidden` because the owner's name is written beside it; DataTable shows `empty` whenever `data` is empty, so the filtered `rows` drive it:
```tsx
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Avatar } from "../components/avatar/avatar.tsx";
import { Badge } from "../components/badge/badge.tsx";
import { Button } from "../components/button/button.tsx";
import { Container } from "../components/container/container.tsx";
import { DataTable } from "../components/data-table/data-table.tsx";
import { EmptyState } from "../components/empty-state/empty-state.tsx";
import { Field, FieldLabel } from "../components/field/field.tsx";
import { Inline } from "../components/inline/inline.tsx";
import { PageHeader } from "../components/page-header/page-header.tsx";
import { SearchInput } from "../components/search-input/search-input.tsx";
import { Select } from "../components/select/select.tsx";
import { Stack } from "../components/stack/stack.tsx";

const PROJECTS = [
  { id: "atlas", name: "Atlas", owner: "Ada Lovelace", status: "Active", updated: "2026-11-27" },
  { id: "beacon", name: "Beacon", owner: "Grace Hopper", status: "Paused", updated: "2026-11-20" },
  { id: "cobalt", name: "Cobalt", owner: "Alan Turing", status: "Active", updated: "2026-11-26" },
  {
    id: "delta",
    name: "Delta",
    owner: "Katherine Johnson",
    status: "Archived",
    updated: "2026-09-14",
  },
  { id: "ember", name: "Ember", owner: "Ada Lovelace", status: "Active", updated: "2026-11-25" },
  {
    id: "fjord",
    name: "Fjord",
    owner: "Margaret Hamilton",
    status: "Paused",
    updated: "2026-11-02",
  },
  {
    id: "granite",
    name: "Granite",
    owner: "Alan Turing",
    status: "Archived",
    updated: "2026-08-30",
  },
  { id: "harbor", name: "Harbor", owner: "Grace Hopper", status: "Active", updated: "2026-11-28" },
  {
    id: "iris",
    name: "Iris",
    owner: "Katherine Johnson",
    status: "Active",
    updated: "2026-11-18",
  },
  {
    id: "juniper",
    name: "Juniper",
    owner: "Margaret Hamilton",
    status: "Paused",
    updated: "2026-10-21",
  },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Paused", label: "Paused" },
  { value: "Archived", label: "Archived" },
];

export function ResourceListPage() {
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

  return (
    <Container size="lg">
      <Stack gap="6">
        <PageHeader
          title="Projects"
          description="Everything your team is working on."
          actions={<Button startIcon={<PlusIcon size="1em" aria-hidden />}>New project</Button>}
        />
        <Inline gap="3" align="end">
          <SearchInput
            aria-label="Search projects"
            value={query}
            onValueChange={setQuery}
            onClear={() => setQuery("")}
          />
          <Field>
            {(control) => (
              <>
                <FieldLabel>Status</FieldLabel>
                <Select
                  {...control}
                  items={STATUS_OPTIONS}
                  value={status}
                  onValueChange={(value) => setStatus(value ?? "all")}
                />
              </>
            )}
          </Field>
        </Inline>
        <DataTable
          caption="Projects"
          data={rows}
          getRowId={(row) => row.id}
          defaultPagination={{ pageIndex: 0, pageSize: 5 }}
          empty={
            <EmptyState
              headingLevel={2}
              title="No projects match"
              description="Try a different name or status."
              action={
                <Button variant="outline" onClick={reset}>
                  Reset filters
                </Button>
              }
            />
          }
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
                  tone={
                    row.status === "Active"
                      ? "success"
                      : row.status === "Paused"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {row.status}
                </Badge>
              ),
            },
            { id: "updated", header: "Updated", accessor: "updated" },
          ]}
        />
      </Stack>
    </Container>
  );
}
```
2. In `packages/styles/src/recipes/recipes.meta.ts`, insert directly before the `settings` entry:
```ts
  {
    slug: "resource-list",
    title: "Resource list",
    description:
      "A searchable, filterable table of records with status badges, owners, an empty result and paging.",
  },
```
3. In `packages/styles/src/recipes/recipes.test.tsx`, insert the AC1 row directly before the `settings` row of `EXPECTED_COMPONENTS`. Change nothing else in that file.
4. Create `packages/styles/src/recipes/resource-list.test.tsx` with exactly this content:
```tsx
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { expect, it } from "vitest";
import { ResourceListPage } from "./resource-list.recipe.tsx";

function projectRows(container: HTMLElement): HTMLTableRowElement[] {
  return [...container.querySelectorAll("tbody tr")].filter(
    (row): row is HTMLTableRowElement =>
      row instanceof HTMLTableRowElement &&
      row.querySelector("td")?.getAttribute("colspan") === null,
  );
}

function firstCells(container: HTMLElement): string[] {
  return projectRows(container).map((row) => row.querySelector("td")?.textContent ?? "");
}

it("the resource list filters to an empty state and back", async () => {
  const user = userEvent.setup();
  const { container } = render(<ResourceListPage />);
  const search = screen.getByRole("searchbox", { name: "Search projects" });
  await user.type(search, "atlas");
  expect(firstCells(container)).toEqual(["Atlas"]);
  await user.clear(search);
  await user.type(search, "zzz");
  expect(screen.getByRole("heading", { name: "No projects match" })).not.toBeNull();
  expect(projectRows(container)).toHaveLength(0);
  await user.click(screen.getByRole("button", { name: "Reset filters" }));
  expect((search as HTMLInputElement).value).toBe("");
  expect(projectRows(container)).toHaveLength(5);
});

it("the resource list search matches owners case-insensitively", async () => {
  const user = userEvent.setup();
  const { container } = render(<ResourceListPage />);
  await user.type(screen.getByRole("searchbox", { name: "Search projects" }), "ADA");
  expect(firstCells(container)).toEqual(["Atlas", "Ember"]);
});
```
5. Browser check: `make gallery`, open `http://localhost:5173/#/docs/recipes/resource-list`, "Preview" tab, at preview widths "Full width", "Tablet · 768" and "Phone · 375". In light: the search field and the Status select sit on one line at Full width and wrap onto two lines at Phone; the table shows five rows and a pager to page 2; typing "zzz" shows the "No projects match" empty state inside the table frame and "Reset filters" brings the rows back; choosing "Paused" in Status leaves Beacon, Fjord and Juniper; the page never scrolls sideways (the table scrolls inside its frame). In dark: the same layout, the table and toolbar surfaces are dark with light text, the status badges stay distinguishable (green, amber, grey), and the avatars' initials remain legible.
6. Gates, in order: `make generate`, `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=recipes`, `make test`, `make examples-check`, `make gallery-budget` (prints the `initial JavaScript` figure; quote it in the report), `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run. `make generate-check` compares against the git index, so the builder does not run it; the lead runs it after staging the change. Do not edit `tools/gallery-budget.ts`: T-0438 edits `GALLERY_RULES` in the same wave, and the lead applies T-0437's ratchet rule once after the wave merges.

## Evidence
- Built by a Sonnet builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
