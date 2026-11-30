---
id: T-0371
title: Open the tokens page pre-filtered from its link
kind: feature
state: done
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
touches: [apps/gallery/src/pages/tokens-page.tsx, apps/gallery/src/pages/tokens-page.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/app-tokens-query.test.tsx, apps/gallery/src/route-query.ts, apps/gallery/src/route-query.test.ts]
reuses: []
profile: ""
relates_to: [T-0372]
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): '⌘K search … over tokens'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0351]
---

## Outcome
A link such as `#/foundations/tokens?q=color-bg` opens the tokens page with its filter already set to `color-bg`.

## Out of scope
- The search palette that produces these links: T-0372.
- Writing the filter back into the URL as the user types: not planned (the filter stays local state).
- Browser and screenshot checks: none (the owner stopped browser testing); the route wiring is proven in jsdom (AC3). No CSS changes.

## Acceptance criteria
- AC1. Given `<TokensPage initialQuery="color-bg" />`, when it renders, then the "Filter tokens" field has the value `color-bg` and the `role="status"` text reads `${n} of ${total} tokens`, where `total` is the length of `packages/styles/src/tokens/tokens.generated.json` and `n` is the number of tokens whose `name` or `group` contains `color-bg` or whose lowercased `description` does (the page's existing filter rule), with `0 < n < total`.
- AC2. Given `<TokensPage />` (no prop) or `<TokensPage initialQuery="" />`, when it renders, then the field is empty and the status reads `${total} of ${total} tokens`.
- AC3. Given `App` rendered in jsdom at `#/foundations/tokens?q=radius`, when the page module arrives, then `#main`'s `h1` reads "Tokens" and the "Filter tokens" field shows `radius`; when the hash then changes to `#/foundations/tokens?q=space`, the field shows `space`. Positive control: before the change the same test finds the `h1` "Page not found" (observed), so the test sees the routing it checks.
- AC4. Given `routeQuery(route, name)` from `apps/gallery/src/route-query.ts`, when it is called with `("/foundations/tokens?q=radius", "q")`, then it returns `"radius"`; with `("/foundations/tokens", "q")` or `("/foundations/tokens?x=1", "q")` it returns `""`; with `("/foundations/tokens?q=a&q=b", "q")` it returns `"a"`.

## Cases not decided here
- A `q` matching nothing: the page shows `0 of <total> tokens` (existing behaviour of the filter, no new rule).
- A repeated `q` parameter: `URLSearchParams.get` takes the first (AC4); accepted.
- A query on any other page: `Page` matches every route by its path, so it renders the page and ignores the query; no criterion here, no rule depends on it.

## Tests to write first
- AC1 — `starts filtered by the initial query` — `apps/gallery/src/pages/tokens-page.test.tsx`, vitest project `docs`, `make test FILTER=tokens-page` — `expect(screen.getByLabelText("Filter tokens")).toHaveValue("color-bg")` and `expect(screen.getByRole("status")).toHaveTextContent(`${n} of ${total} tokens`)`, with `n` computed in the test from the JSON by the rule in AC1 and `expect(n).toBeGreaterThan(0)`, `expect(n).toBeLessThan(total)`; fails before because `TokensPage` ignores the prop (the field value is `""`, observed), and `make typecheck` rejects the undeclared prop.
- AC2 — `starts unfiltered with %s` — same file, `it.each` over `<TokensPage key="none" />` and `<TokensPage key="empty" initialQuery="" />`; asserts `toHaveValue("")` and `toHaveTextContent(`${total} of ${total} tokens`)` — both rows pass at runtime before (regression guard); the `initialQuery=""` row fails `make typecheck` until the prop is declared.
- AC3 — `opens the tokens page filtered by the q parameter and follows a new one` — `apps/gallery/src/app-tokens-query.test.tsx`, project `docs`, `make test FILTER=app-tokens-query` — asserts the `h1`'s `textContent` `toBe("Tokens")`, the field `toHaveValue("radius")`, then after the hash change `toHaveValue("space")`; fails before with `expected 'Page not found' to be 'Tokens'` (observed).
- AC4 — `reads one query parameter from a route` — `apps/gallery/src/route-query.test.ts`, project `docs`, `make test FILTER=route-query` — the four `toBe` assertions of AC4; fails because `./route-query.ts` does not exist.

## Provides
- `apps/gallery/src/pages/tokens-page.tsx`: `export function TokensPage({ initialQuery = "" }: { initialQuery?: string })`.
- Route form `/foundations/tokens?q=<token name>`, which T-0372 links to.
- `apps/gallery/src/route-query.ts`: `export function routeQuery(route: string, name: string): string` (`new URLSearchParams(route.split("?")[1] ?? "").get(name) ?? ""`); T-0372 may use it.
- `Page` in `app.tsx` takes `{ route, path, previewWidth }: { route: string; path: string; previewWidth: string }` and matches every route by `path` (the part before `?`), so any page may carry a query; the theme picker still receives the full `route`.

## Relies on
- T-0351 — `TokensPage` loaded lazily from `apps/gallery/src/app.tsx`, `Page({ route, previewWidth }: { route: string; previewWidth: string })` rendered inside `<Suspense fallback={<PageLoading />}>`, `App` computing `const path = route.split("?")[0] ?? route;`, and `App` renderable in the `docs` vitest project (the `virtual:jp-manifest` alias). The `docs` project's `@jplimack/styles/tokens.json` alias to `packages/styles/src/tokens/tokens.generated.json` is on main already (T-0212).

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: no hot path.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/src/tokens/tokens.generated.json`, imported in `tokens-page.test.tsx` by relative path with `with { type: "json" }` to read `total`; the page reads the same file through the existing `docs` alias.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 on a scratch copy of main with T-0351 applied: the files and edits below were applied verbatim; the four test files passed (`make test FILTER=tokens`: 4, `FILTER=route-query`: 1); before states observed on the original `tokens-page.tsx` and `app.tsx`; `make typecheck`, `make test` (139 files, 2533 tests, together with T-0352, T-0370, T-0432) and `make gallery-budget` passed. Changes from the earlier draft: the browser check became the jsdom test AC3; the vitest alias step was dropped (main has it since T-0212); `routeQuery` lives in its own module `route-query.ts` instead of `router.ts`, because T-0370 inserts an import directly after `app.tsx`'s `./router.ts` import line and editing that line conflicts in a parallel merge (observed with `git merge-file`); with the separate module the edits here merge cleanly with T-0370's and T-0432's. Executor: haiku.

## Build notes
1. Create `apps/gallery/src/route-query.test.ts` with exactly:
   ```ts
   import { describe, expect, it } from "vitest";
   import { routeQuery } from "./route-query.ts";

   describe("routeQuery", () => {
     it("reads one query parameter from a route", () => {
       expect(routeQuery("/foundations/tokens?q=radius", "q")).toBe("radius");
       expect(routeQuery("/foundations/tokens", "q")).toBe("");
       expect(routeQuery("/foundations/tokens?x=1", "q")).toBe("");
       expect(routeQuery("/foundations/tokens?q=a&q=b", "q")).toBe("a");
     });
   });
   ```
   `apps/gallery/src/pages/tokens-page.test.tsx` with exactly:
   ```tsx
   import { render, screen } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import tokenData from "../../../../packages/styles/src/tokens/tokens.generated.json" with {
     type: "json",
   };
   import { TokensPage } from "./tokens-page.tsx";

   const total = tokenData.length;

   describe("TokensPage", () => {
     it("starts filtered by the initial query", () => {
       const n = tokenData.filter(
         (token) =>
           token.name.includes("color-bg") ||
           token.group.includes("color-bg") ||
           token.description.toLowerCase().includes("color-bg"),
       ).length;
       expect(n).toBeGreaterThan(0);
       expect(n).toBeLessThan(total);
       render(<TokensPage initialQuery="color-bg" />);
       expect(screen.getByLabelText("Filter tokens")).toHaveValue("color-bg");
       expect(screen.getByRole("status")).toHaveTextContent(`${n} of ${total} tokens`);
     });

     it.each([
       ["no prop", <TokensPage key="none" />],
       ["an empty query", <TokensPage key="empty" initialQuery="" />],
     ])("starts unfiltered with %s", (_case, page) => {
       render(page);
       expect(screen.getByLabelText("Filter tokens")).toHaveValue("");
       expect(screen.getByRole("status")).toHaveTextContent(`${total} of ${total} tokens`);
     });
   });
   ```
   and `apps/gallery/src/app-tokens-query.test.tsx` with exactly:
   ```tsx
   import { ThemeProvider } from "@jplimack/styles";
   import { act, render, within } from "@testing-library/react";
   import { afterEach, describe, expect, it } from "vitest";
   import { App } from "./app.tsx";
   import { ThemeEditorProvider } from "./theme-state.tsx";

   /** The tokens page arrives through a dynamic import; the first import takes seconds in jsdom. */
   const FIND_TIMEOUT_MS = 15_000;
   const TEST_TIMEOUT_MS = 20_000;

   function mainElement(): HTMLElement {
     const main = document.getElementById("main");
     if (!main) throw new Error("missing #main");
     return main;
   }

   afterEach(() => {
     window.location.hash = "";
   });

   describe("tokens page query", () => {
     it(
       "opens the tokens page filtered by the q parameter and follows a new one",
       async () => {
         window.location.hash = "#/foundations/tokens?q=radius";
         render(
           <ThemeProvider>
             <ThemeEditorProvider>
               <App />
             </ThemeEditorProvider>
           </ThemeProvider>,
         );
         const main = mainElement();
         const heading = await within(main).findByRole(
           "heading",
           { level: 1 },
           { timeout: FIND_TIMEOUT_MS },
         );
         expect(heading.textContent).toBe("Tokens");
         expect(within(main).getByLabelText("Filter tokens")).toHaveValue("radius");
         await act(async () => {
           window.location.hash = "#/foundations/tokens?q=space";
           window.dispatchEvent(new HashChangeEvent("hashchange"));
         });
         expect(within(main).getByLabelText("Filter tokens")).toHaveValue("space");
       },
       TEST_TIMEOUT_MS,
     );
   });
   ```
   Run `make test FILTER=tokens` and `make test FILTER=route-query`: AC1, AC3 and AC4 fail as stated in Tests to write first.
2. Create `apps/gallery/src/route-query.ts` with exactly:
   ```ts
   /** The value of one query parameter in a hash route, or an empty string. */
   export function routeQuery(route: string, name: string): string {
     return new URLSearchParams(route.split("?")[1] ?? "").get(name) ?? "";
   }
   ```
3. In `apps/gallery/src/pages/tokens-page.tsx`, replace the two lines `export function TokensPage() {` and `  const [query, setQuery] = useState("");` with:
   ```tsx
   export function TokensPage({
     initialQuery = "",
   }: {
     /** Filter text the page starts with, from the route's `q` parameter. */
     initialQuery?: string;
   }) {
     const [query, setQuery] = useState(initialQuery);
   ```
4. In `apps/gallery/src/app.tsx`, each edit in place, nothing else:
   - Directly before the line `import { href, useRoute } from "./router.ts";` insert `import { routeQuery } from "./route-query.ts";` (leave the `./router.ts` line itself unchanged).
   - Replace `function Page({ route, previewWidth }: { route: string; previewWidth: string }) {` with:
     ```tsx
     function Page({
       route,
       path,
       previewWidth,
     }: {
       route: string;
       path: string;
       previewWidth: string;
     }) {
     ```
   - In the body of `Page`, change every `route` used for matching to `path`: `route.startsWith(PICKER_ROUTE)` becomes `path.startsWith(PICKER_ROUTE)`; each `route === "<x>"` becomes `path === "<x>"` (13 lines); `findRecipe(manifest.recipes, route)` becomes `findRecipe(manifest.recipes, path)`; `.exec(route)?.[1]` becomes `.exec(path)?.[1]`. Keep `<ThemePickerPage route={route} />` and the `Page not found` text `<code>{route}</code>` as they are.
   - Replace `if (route === "/foundations/tokens") return <TokensPage />;` (already `path ===` after the previous step) with the two lines:
     ```tsx
       if (path === "/foundations/tokens")
         return <TokensPage key={route} initialQuery={routeQuery(route, "q")} />;
     ```
     (the `key` remounts the page when the query changes, AC3).
   - Replace `<Page route={route} previewWidth={previewWidth} />` with `<Page route={route} path={path} previewWidth={previewWidth} />`.
5. Run `make test FILTER=tokens`, `make test FILTER=route-query` and `make test FILTER=app` (T-0351's `app.test.tsx` must still pass): all pass.
6. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so in the report). Commit as `feat: open the tokens page pre-filtered from its link`.

## Evidence
- Built by a Haiku builder from this specification, commit 5594b56, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2523 passed. `make test-react18`: 2523 passed. `make gallery-budget`: 330,598 / 350,000 JS. `make test-consumers`: 3 built. `make generate-check`: pass.
