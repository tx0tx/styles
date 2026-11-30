---
id: T-0032
title: Publish llms.txt with the package
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [tools/llms.ts, Makefile, packages/styles/package.json, packages/styles/llms.generated.txt, packages/styles/src/llms.test.ts, tools/pack-check.ts]
reuses: []
profile: ""
relates_to: []
derived_from: "T-0032 draft — agents without MCP read an llms.txt summary"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
An agent without MCP can read `node_modules/@jplimack/styles/llms.generated.txt` (export `@jplimack/styles/llms.txt`) to learn every component, its import and the semantic tokens.

## Out of scope
- Page recipes in llms.txt — recipes are served by `styles_get_recipe` (T-0304); adding them here is not planned.
- Full prop tables — those stay in `manifest.json` and `styles_get_component`; llms.txt points to both.
- Gallery or docs page mention — the MCP page is being edited by T-0034 and T-0302; not added here.

## Acceptance criteria
- AC1. Given `make generate`, when `packages/styles/llms.generated.txt` is read, then it starts with `# @jplimack/styles\n\n> ` and, for every component in `manifest.generated.json`, contains a line starting `- **<Name>**: ` that includes the component's `import` statement.
- AC2. Given the same file, then every token with `tier: "semantic"` in `tokens.generated.json` appears as `` `<cssVar>` `` and no token with `tier: "primitive"` does. Positive control: the same assertion loop finds every semantic `cssVar`, so a missing token section would fail it.
- AC3. Given `make pack-check`, then it exits 0, its output contains a line matching `^ok   packages/styles/llms.generated.txt: [0-9]+ / 20000 bytes gzipped$`, the export `./llms.txt` resolves to `packages/styles/llms.generated.txt` (the existing export-target check in `tools/pack-check.ts` would print `export target ./llms.generated.txt does not exist` otherwise), publint reports no missing file for `./llms.txt` in the packed tarball (it does when the file is absent from `files`), and attw does not report `llms.txt` (it is in `ATTW_NON_JS_ENTRYPOINTS`).
- AC4. Given a committed tree and an edit to a component's meta description, when `make generate-check` runs, then it exits non-zero and its `git diff --stat` output lists `packages/styles/llms.generated.txt` (because the file is in `GENERATED`). It also lists `manifest.generated.json`, which is why the assertion is on the llms line, not on the exit code alone.

## Cases not decided here
- A component with no required props — its line has no "Required:" suffix (Build notes step 3); covered by AC1's loop since most components have none.
- A token with an empty description — printed as `` - `--jp-x` `` with nothing after it; accepted.
- Charts components — listed like any other, with their own import path (`@jplimack/styles/charts`), because the line uses the manifest's `import` field.

## Tests to write first
- AC1 — "llms.txt lists every component with its import" — `packages/styles/src/llms.test.ts`, vitest project `styles` — asserts `text.startsWith("# @jplimack/styles\n\n> ")` is `true`, and for each entry of `manifest.components` (141 today), that `text.split("\n")` has an entry that starts with `` `- **${component.name}**: ` `` and includes `` `\`${component.import}\`` ``. Fails until implemented because `../llms.generated.txt` does not exist, so vitest cannot resolve the `?raw` import and the file fails to load.
- AC2 — "llms.txt lists the semantic tokens and no primitives" — same file — for each token in `tokens.generated.json` with `tier === "semantic"` (115 today) asserts `text` contains `` `\`${token.cssVar}\`` `` (this half is the positive control), and for each with `tier === "primitive"` (130 today) asserts `text` does not contain `` `\`${token.cssVar}\`` ``. Fails until implemented for the same unresolved-import reason.
- AC3 — "`make pack-check` budgets and exports llms.txt" — run `make pack-check 2>&1 | tee $TMPDIR/pack.txt; grep -E '^ok   packages/styles/llms.generated.txt: [0-9]+ / 20000 bytes gzipped$' $TMPDIR/pack.txt` — the target exits 0 and the grep finds one line. Fails before the change because `SIZE_BUDGETS` has no `llms.generated.txt` entry, so no such line is printed.
- AC4 — `make generate-check 2>&1 | grep -q 'packages/styles/llms.generated.txt'` after a hand edit to the `description` in `packages/styles/src/components/badge/badge.meta.ts`, run once, then revert — fails before the change because the file is not generated or in `GENERATED`, so the stat never names it (the exit code alone is already non-zero today via `manifest.generated.json`, so it proves nothing). This needs `packages/styles/llms.generated.txt` in the git index: `require-clean-tree` runs `git ls-files --error-unmatch` first, so an untracked file prints no stat at all. Staging is a git write and needs the owner's go-ahead (and an unsandboxed run). Without it, AC4 is reported as "not run: needs the new file staged", and the builder instead records `make -n generate-check | grep -c 'packages/styles/llms.generated.txt'` printing a number above `0` (the recipe names the file once `GENERATED` has it; it prints `0` before the change).

## Provides
- `packages/styles/llms.generated.txt`, shipped in the package and exported as `@jplimack/styles/llms.txt`.
- `tools/llms.ts`, run by `make generate` after `tools/manifest.ts`.

## Relies on
- Existing data only: `packages/styles/manifest.generated.json` (`Manifest`: `components[].name`, `.category`, `.description`, `.import`, `.partDocs[].props[].required`), `packages/styles/src/tokens/tokens.generated.json` (`TokenRecord`: `cssVar`, `tier`, `group`, `description`), `CATEGORIES` from `packages/styles/src/internal/define.ts`.

## Contract
New package export `"./llms.txt": "./llms.generated.txt"` and file in `files`. Additive, not breaking.

## Measurement
- Size: gzip budget 20 000 bytes for `packages/styles/llms.generated.txt` in `SIZE_BUDGETS` — provisional: no evidence yet (estimate: 141 components at ~200 characters plus ~100 semantic tokens, about 10 kB gzipped).
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
None: generated from the real manifest and tokens.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `tools/manifest.ts` (how it writes JSON and logs), `tools/lib.ts` (`STYLES_DIR`, `SRC_DIR`, `fail`), `Makefile` (`generate`, `GENERATED`, `ATTW_NON_JS_ENTRYPOINTS`), `packages/styles/package.json`, `tools/pack-check.ts` (`SIZE_BUDGETS`).
2. `tools/llms.ts` reads the two JSON files with `readFileSync` + `JSON.parse` (typed as `Manifest` and `TokenRecord[]` from `../packages/styles/src/internal/define.ts`) and writes `llms.generated.txt` in `STYLES_DIR`. Log `llms.txt: N components, N tokens, N bytes`.
3. Exact layout (lines joined with `\n`, file ends with one `\n`):
   ```
   # @jplimack/styles

   > Themeable React components and design tokens. Import components from "@jplimack/styles", load "@jplimack/styles/styles.css" once, and use var(--jp-*) tokens for every colour, space, radius and font. Never hard-code a colour.

   Exact props and runnable examples for every component are in "@jplimack/styles/manifest.json". The MCP server "@jplimack/styles-mcp" (binary jp-styles-mcp) serves the same data and can validate JSX with styles_validate_usage.

   ## Components

   ### <Category label>
   <one component line per component in this category>

   <next category heading and its lines, for every non-empty category>

   ## Tokens

   ### <group>
   <one token line per semantic token in this group>

   <next group heading and its lines, for every group>
   ```
   There is one empty line after every heading and after the last line of each list except the very last list, and none between lines of one list. The file ends with the last token line plus a single `\n` (no empty line after it).

   A component line is built exactly as
   ```ts
   const required = [...new Set(component.partDocs.flatMap((part) => part.props.filter((prop) => prop.required && prop.name !== "children").map((prop) => prop.name)))];
   const suffix = required.length === 0 ? "" : `; Required: ${required.map((name) => `\`${name}\``).join(", ")}`;
   const line = `- **${component.name}**: ${component.description} \`${component.import}\`${suffix}`;
   ```
   A token line is `` `- \`${token.cssVar}\`: ${token.description}` `` (no semantic token has an empty description today; one that does gets `` `- \`${token.cssVar}\`` `` with no colon).
   Category order is `CATEGORIES`; skip empty categories; label = copy of `categoryLabel` in `apps/gallery/src/app.tsx` (`category.replace("-", " ")`, first letter upper-cased; no category has two hyphens), e.g. `data-display` → `Data display`. Components within a category in manifest order. "Required" lists required prop names across all parts except `children`, deduplicated, in order of appearance; omit the suffix when none. Token groups in first-appearance order, semantic tier only.
4. Makefile (T-0210 edits the same lists in no fixed order, so insert at these anchors and leave every other entry as it is): add `$(NODE) tools/llms.ts` as the last line of `generate`, after `$(NODE) tools/brand.ts`; in `GENERATED`, add the line `	packages/styles/llms.generated.txt` directly after `	packages/styles/manifest.generated.json \`, ending it with ` \`; in `ATTW_NON_JS_ENTRYPOINTS`, insert ` llms.txt` directly after `manifest.json`.
5. `packages/styles/package.json`: in `files`, add `"llms.generated.txt"` directly after `"manifest.generated.json",`; in `exports`, add `"./llms.txt": "./llms.generated.txt",` on the line directly after `"./manifest.json": "./manifest.generated.json",`.
6. `tools/pack-check.ts`: add `"packages/styles/llms.generated.txt": 20_000,` to `SIZE_BUDGETS` directly after the `"packages/styles/dist/tokens.css": 6_000,` entry.
7. Test reads the file with Vite's raw import, `import text from "../llms.generated.txt?raw";` (typed `string` by the `vite/client` reference in `src/test-env.d.ts`; checked 2026-11-29 that vitest returns a `.txt` file's content this way). Do not use `node:fs` or `import.meta.dirname`: `packages/styles/tsconfig.json` loads no Node types (TypeScript 7 defaults `types` to `[]`), so they do not compile under `make typecheck`. Read the JSON with import attributes, like `manifest.test.tsx`: `import manifest from "../manifest.generated.json" with { type: "json" };` and `import tokens from "./tokens/tokens.generated.json" with { type: "json" };`.
8. Lessons: GNU make 3.81 — keep `generate` one command per line, no `.ONESHELL`. `make generate-check` uses git: the new generated file must be staged or committed with the change, which needs the owner's go-ahead.
9. Gates: `make generate`, `make typecheck`, `make test FILTER=llms`, `make test`, `make pack-check`, `make lint` (unsandboxed). `make generate-check` only with the owner's go-ahead to stage the generated files; without it, run `make generate` twice, record `shasum packages/styles/llms.generated.txt` after each run and check the two hashes are equal (the generator is deterministic), and report generate-check as not run.

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit aae85e8, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
