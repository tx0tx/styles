---
id: T-0224
title: Render frank's memory page from library form and table components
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
touches: [dashboard/app/memory/page.tsx, dashboard/app/memory/page.module.css]
reuses: []
profile: ""
relates_to: [T-0223]
derived_from: "T-0005: a themed page; frank dashboard/app/memory/page.tsx"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A frank user sets, searches and reads stored facts through labelled library form controls and a library table in the shared look.

## Out of scope
- The data flow: `memoryClient.listFacts`, `searchFacts`, `setFact`, `PAGE_SIZE = 50` and
  `formatTimestamp` stay exactly as they are.
- Paging beyond the first 50 facts, sorting and per-column filters: not on this page today; DataTable
  would add them later as its own change.
- The health page: T-0223.

## Acceptance criteria
- AC1. Given `make build-ts`, when `dashboard/.next/server/app/memory.html` is read, then it contains
  an `<h1` "Memory" inside `jp-page-header`, a form whose inputs have visible labels "Key" and "Value"
  (each `<label for=…>` matching its input's `id`), a search input with an accessible name "Search
  facts", and buttons "Set" and "Search" with class `jp-button`.
- AC2. Given the dev server with the gateway running, when the user fills Key and Value and submits
  "Set", then the button shows the library's loading state while saving, both fields clear on success,
  and the new fact appears in a `jp-table` table with columns Key, Value, Created, Updated.
- AC3. Given a failing `setFact` (gateway stopped), when the user submits "Set", then a danger-toned
  message with `role="alert"` under the form reads the error text, and both fields keep their values.
- AC4. Given no facts, when the page loads, then an `EmptyState` titled "No facts stored yet" shows;
  given a failing `listFacts`, a danger `Alert` titled "Couldn't load facts" shows with the error text.
- AC5. Given the frank source, when `grep -nE 'className=|style=\{\{|placeholder="(Key|Value)"' dashboard/app/memory/page.tsx`
  runs, then it prints nothing, and `dashboard/app/memory/page.module.css` does not exist. Positive
  control: the same grep on the parent commit prints the old classNames and placeholders.

## Cases not decided here
None: the search box's empty submit reloads the full list (existing rule, kept); clearing the search
box reloads the full list (SearchInput's clear button, replacing the old "Clear" button); loading, error, empty and populated list states are AC1, AC4 and
AC2; the set form's success and failure are AC2 and AC3.

## Tests to write first
No test runner in frank's dashboard (see T-0221).
- AC1 — `the memory page labels every control` — after `make build-ts`, in `dashboard/`:
  `grep -qE '<label[^>]*>Key<' .next/server/app/memory.html && grep -q 'aria-label="Search facts"' .next/server/app/memory.html`
  (the required marker `*` is a span inside the label, so the label text is followed by `<`)
  — fails today (inputs use placeholders only).
- AC5 — the grep above — fails today.
- AC2, AC3, AC4 — browser checks (Build notes 5).

## Provides
- `dashboard/app/memory/page.tsx` built from `Stack`, `PageHeader`, `Card`/`CardHeader`/`CardTitle`/`CardContent`,
  `Field`/`FieldLabel`, `Input`, `SearchInput`, `Button`, `Inline`, `Spinner`, `Text`, `Code`,
  `Alert`/`AlertTitle`/`AlertDescription`, `EmptyState` and `Table`/`TableHeader`/`TableRow`/`TableHead`/`TableBody`/`TableCell`
  from `@jplimack/styles`.

## Relies on
- T-0222 — `AppFrame` provides `<main>` and the page padding.

## Contract
None in the library or in frank's RPCs.

## Measurement
None: no budget in frank.

## Telemetry
None: the three RPC calls are unchanged.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Build notes
1. In frank, branch `T-0224/memory-page`. Read `dashboard/app/memory/page.tsx` and its module, and in
   `/Users/jplimack/repos/styles/packages/styles/src/components/`: `field/field.tsx` and
   `field.examples.tsx` (`WithInput`: Field takes a function child and its argument is spread on the
   control), `search-input/search-input.tsx` (its props, including the clear button and its label),
   `table/table.tsx`, `input/input.tsx`, `button/button.tsx` (`loading`).
2. Structure (do not change): `<Stack gap="6">`; `<PageHeader level={1} title="Memory" />`; a
   `<Card>` with `<CardHeader><CardTitle level={2}>Set a fact</CardTitle></CardHeader>` and the set
   form in `<CardContent>`: `<form onSubmit={handleSetFact}><Stack gap="4"><Inline gap="4" align="end" wrap>`
   two `Field required` blocks (labels "Key" and "Value", `Input` spread with the field argument, no
   placeholders) and `<Button type="submit" loading={submitting}>Set</Button></Inline>`, then the
   submit error as `<Text size="sm" tone="danger" role="alert">{submitError}</Text>` when present
   (`role="alert"` so it is announced; `FieldError` is per-field and this error is form-level).
3. Search: `<form onSubmit={handleSearch}><Inline gap="2" align="end" wrap>` with
   `<SearchInput aria-label="Search facts" placeholder="Search facts…" value={searchQuery} onValueChange={setSearchQuery} onClear={loadFacts} loading={searching} />`
   and `<Button type="submit" variant="outline" tone="neutral">Search</Button>`. SearchInput's own
   clear button (named "Clear search" by default) and Escape replace the separate "Clear" button,
   which is removed; `onClear` reloads the full list, as the old button did. Enter submits the form,
   so do not also pass `onSearch` (it would search twice).
4. List states: loading as in T-0223 (`Spinner` + muted "Loading facts…"); error
   `<Alert tone="danger"><AlertTitle>Couldn't load facts</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>`;
   empty `<EmptyState headingLevel={2} title="No facts stored yet" description="Set a fact above and it appears here." />`;
   populated `<Table aria-label="Facts" scrollLabel="Facts table" density="compact" hoverable>` with
   `TableHeader` › `TableRow` › four `TableHead scope="col"` (Key, Value, Created, Updated) and one
   `TableRow` per fact: the key in `<Code>{fact.key}</Code>` (library `Code`, monospace), the value as
   plain text, both timestamps in `<Text as="span" size="sm" tone="muted">`. `Table` wraps itself in
   a scrollable, focusable region (named by `scrollLabel`), so no extra wrapper.
5. Browser check, `cd dashboard && npm run dev` → http://localhost:3000/memory, light and dark: labels
   above inputs, inputs and the Set button share a baseline, focus rings visible on every control,
   the table's header row and zebra/borders follow the theme, long values wrap rather than overflow.
   With the gateway (`make dev`): AC2 round trip and search. Without it: AC3 and AC4's error. Narrow
   to 375 px: the form fields stack, the table scrolls horizontally inside its wrapper.
6. Gates in frank: `make build-ts`, `make lint-ts`, the AC1 and AC5 greps.
7. Pitfalls: `Field`'s function child is the only way the label `for` and the input `id` match;
   forgetting the spread leaves the label unassociated (AC1 catches it). ADR-020 forbids
   `className` strings and inline styles in JSX; use component props or a CSS module with tokens.
   Commit in frank: `feat(dashboard): render memory with @jplimack/styles form and table components`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
