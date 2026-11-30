---
id: T-0371
title: Open the tokens page pre-filtered from its link
kind: feature
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0040
implements: []
depends_on: [T-0351]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/tokens-page.tsx, apps/gallery/src/pages/tokens-page.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/router.ts, apps/gallery/src/router.test.ts, vitest.config.ts]
reuses: []
profile: ""
relates_to: [T-0372]
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): '⌘K search … over tokens'"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
A link such as `#/foundations/tokens?q=color-bg` opens the tokens page with its filter already set to `color-bg`.

## Out of scope
- The search palette that produces these links: T-0372.
- Writing the filter back into the URL as the user types: not planned (the filter stays local state).

## Acceptance criteria
- AC1. Given `<TokensPage initialQuery="color-bg" />`, when it renders, then the "Filter tokens" field has the value `color-bg` and the `role="status"` text reads `${n} of ${total} tokens`, where `total` is the token count in `tokens.generated.json` (245 on 2026-11-29) and `n` is the number of tokens whose `name` or `group`, or lowercased `description`, contains `color-bg` (the page's existing filter rule), with `0 < n < total`.
- AC2. Given `<TokensPage />` (no prop) or `initialQuery=""`, when it renders, then the field is empty and the status reads `<total> of <total> tokens`.
- AC3. Given the dev gallery, when http://localhost:5173/#/foundations/tokens?q=radius is opened in light and in dark, then the `h1` reads "Tokens" (not "Page not found"), the "Filter tokens" field shows `radius`, every row in the table is a radius token, and the table follows the scheme (light: paper background, dark ink text; dark: dark background, light text); when the hash then changes to `#/foundations/tokens?q=space`, the field shows `space` and the rows are spacing tokens. Positive control: `#/foundations/tokens` alone shows an empty field and the status `245 of 245 tokens` (or the current total).
- AC4. Given `routeQuery(route, name)` from `apps/gallery/src/router.ts`, when it is called with `("/foundations/tokens?q=radius", "q")`, then it returns `"radius"`; with `("/foundations/tokens", "q")` or `("/foundations/tokens?x=1", "q")` it returns `""`; with `("/foundations/tokens?q=a&q=b", "q")` it returns `"a"`.

## Cases not decided here
- A `q` matching nothing: the page shows `0 of <total> tokens` (existing behaviour of the filter, no new rule).
- A repeated `q` parameter: `URLSearchParams.get` takes the first; accepted.

## Tests to write first
- AC1 — `starts filtered by the initial query` — `apps/gallery/src/pages/tokens-page.test.tsx`, vitest project `docs`, `make test FILTER=tokens-page` — `expect(screen.getByLabelText("Filter tokens")).toHaveValue("color-bg")` and `expect(screen.getByRole("status")).toHaveTextContent(`${n} of ${total} tokens`)`, with `n` computed in the test from the JSON by the rule in AC1 and `expect(n).toBeGreaterThan(0)`, `expect(n).toBeLessThan(total)`; fails because `TokensPage` ignores the prop (the field is empty and the status shows `${total} of ${total}`), and TypeScript rejects the unknown prop until it is declared.
- AC2 — `starts unfiltered without an initial query` — same file, `it.each` over no prop and `initialQuery=""`; asserts the field value is `""` and the status text is `${total} of ${total} tokens` — the no-prop case passes today (regression guard); the `initialQuery=""` case fails to typecheck until the prop is declared.
- AC3 — browser check in light and dark, recorded in the report (the hash-to-page wiring in `app.tsx` is not exported; its parsing is proven by AC4).
- AC4 — `reads one query parameter from a route` — new `apps/gallery/src/router.test.ts`, vitest project `docs` — `expect(routeQuery("/foundations/tokens?q=radius", "q")).toBe("radius")`, `expect(routeQuery("/foundations/tokens", "q")).toBe("")`, `expect(routeQuery("/foundations/tokens?x=1", "q")).toBe("")`, `expect(routeQuery("/foundations/tokens?q=a&q=b", "q")).toBe("a")`; fails because `routeQuery` is not exported.

## Provides
- `apps/gallery/src/pages/tokens-page.tsx`: `export function TokensPage({ initialQuery = "" }: { initialQuery?: string })`.
- Route form `/foundations/tokens?q=<token name>`, which T-0372 links to.
- `apps/gallery/src/router.ts`: `export function routeQuery(route: string, name: string): string` (`new URLSearchParams(route.split("?")[1] ?? "").get(name) ?? ""`); T-0372 may use it.
- `Page` in `app.tsx` matches every route by its path (the part before `?`), so any page may carry a query; the theme picker still receives the full route.

## Relies on
- T-0351 — `TokensPage` is loaded lazily from `app.tsx` and `Page` has its post-split shape.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: no hot path.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/src/tokens/tokens.generated.json`, imported in the test by relative path with `with { type: "json" }` to read `total`. The page imports `@jplimack/styles/tokens.json`, which the `docs` vitest project does not alias today, so this task adds the alias `^@jplimack\/styles\/tokens\.json$` → `packages/styles/src/tokens/tokens.generated.json` to that project in `vitest.config.ts`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/pages/tokens-page.tsx` and `app.tsx` (`Page`), and `vitest.config.ts` (`docs` project aliases).
2. Add the vitest alias to the `docs` project's `alias` array: `{ find: /^@jplimack\/styles\/tokens\.json$/, replacement: join(import.meta.dirname, "packages/styles/src/tokens/tokens.generated.json") }`. Write the test (`import tokenData from "../../../../packages/styles/src/tokens/tokens.generated.json" with { type: "json" };`, `const total = tokenData.length;`), then add the prop: `export function TokensPage({ initialQuery = "" }: { initialQuery?: string })` with `useState(initialQuery)` and a JSDoc on `initialQuery` ("Filter text the page starts with, from the route's `q` parameter.").
3. `Page`: change its signature to `{ route, path, previewWidth }: { route: string; path: string; previewWidth: string }` and pass the `path` that `App` already computes (`route.split("?")[0] ?? route`); compare `path` in every branch except the picker; for tokens render `<TokensPage key={route} initialQuery={routeQuery(route, "q")} />` (import `routeQuery` with `href, useRoute` from `./router.ts`) (the `key` remounts the page when the query changes, AC3).
4. `router.ts`: add `routeQuery` exactly as in Provides, with a one-line JSDoc ("The value of one query parameter in a hash route, or an empty string.").
5. Gates: `make typecheck`, `make test`, `make gallery-budget` (the target T-0437 adds; present once T-0351 is done), `make lint` (unsandboxed; when it cannot run, say so); then AC3 in the browser at http://localhost:5173 in light and dark.
