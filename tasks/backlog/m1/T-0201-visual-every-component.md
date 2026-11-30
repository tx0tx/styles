---
id: T-0201
title: Keep a visual baseline per colour scheme for every gallery component
kind: feature
state: cancelled
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: T-0012
implements: []
depends_on: [T-0013, T-0200, T-0352, T-0373, T-0374]
awaits: []
lanes: []
touches: [tools/visual, .gitattributes]
reuses: [T-0200]
profile: ""
relates_to: [T-0013, T-0212, T-0265]
derived_from: "T-0012: fails on unintended change; E-002 proven when the default direction passes snapshots in light, dark and forced colours"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Any unintended visual change to any component's gallery examples fails `make test-visual` in light, dark or forced colours.

## Out of scope
- The harness, determinism controls and make targets: T-0200.
- Running it in CI: T-0202.
- Fixing anything the baselines reveal (for example a forced-colours defect): filed by the T-0265 review,
  not fixed here.
- Moving chart and marketing CSS out of the main stylesheet: T-0212, which lands after this task and must
  pass `make test-visual` against these baselines.
- Playground and props-table screenshots: only the examples section is captured.

## Acceptance criteria
- AC1. Given the manifest's components (141 on 2026-11-29), when `make test-visual-update` then
  `make test-visual` run, then every component has exactly one baseline in each of
  `tools/visual/__screenshots__/light/`, `dark/` and `forced-colors/` (3 × components files, named
  `<slug>.png`), every test passes, and no baseline shows the placeholder `Loading example…`
  (T-0352's Suspense fallback): `capture` waits until the examples section contains no
  `Loading example…` text before it takes the screenshot.
- AC2. Given baselines written by AC1, when `make test-visual` runs a second time with no change, then
  it reports zero failures. Positive control: AC3, same run command, reports failures.
- AC3. Given the soft badge's `background: var(--_tint);` in `badge.css` changed locally to `background: transparent;`, when `make test-visual` runs,
  then the `badge` test fails in the `light` and `dark` projects, and every other failing test is a
  component whose examples render a Badge (list them in the report). Revert afterwards. (Forced
  colours replaces backgrounds with system colours, so `forced-colors/badge` may pass; that is
  correct.)
- AC4. Given a stray file `tools/visual/__screenshots__/light/not-a-component.png`, when
  `make test-visual` runs, then the test `every baseline belongs to a component` fails and its message
  names `light/not-a-component.png`. Positive control: without the stray file the same test passes.
- AC5. Given a component whose examples never render (its `.g-example` count stays below the manifest
  count), when its test runs, then it fails within 15 seconds with the message
  `<slug>: expected <n> examples` rather than timing out the whole run.

## Cases not decided here
- A component added later: covered by design (tests are generated from the manifest; its first run
  writes the baseline locally and fails under `CI` until committed, T-0200's `updateSnapshots` rule).
- A component removed later: AC4 fails until its three PNGs are deleted.
- An example whose rendering depends on the date: fixed by T-0200's `FIXED_TIME`.

## Tests to write first
All in `tools/visual/gallery.spec.ts`, run by `make test-visual`.
- AC4 — `every baseline belongs to a component` (not a screenshot test; runs in the `light` project
  only, via `test.skip(testInfo.project.name !== "light")`) — builds
  `orphans: string[]` of `` `${folder}/${file}` `` for every `readdirSync` entry of the three folders
  whose name without `.png` is not a manifest slug, then
  `expect(orphans, "baselines with no component").toEqual([])` — with the stray file the failure
  output shows `["light/not-a-component.png"]`; it fails before the work because the test does not
  exist, so nothing reports the stray file.
- AC1 — one test per component, named by its slug, generated with
  `for (const { slug } of MANIFEST.components) test(slug, ({ page }) => capture(page, slug));` — after
  `make test-visual-update`, `ls tools/visual/__screenshots__/<folder> | wc -l` prints the same number as
  `jq '.components | length' packages/styles/manifest.generated.json` (141 on 2026-11-29) for each of
  the three folders and `make test-visual` exits 0; inside `capture`, directly after the count
  assertion, `` await expect(section.getByText("Loading example…"), `${slug}: examples still loading`).toHaveCount(0, { timeout: EXAMPLES_TIMEOUT_MS }); ``
  makes every recorded baseline one taken after T-0352's lazy examples have loaded — fails before the work because only the three
  `button` baselines exist and only the `button` test is generated.
- AC2 — the same generated tests, second `make test-visual` run with no change — exits 0 and the
  summary has no `failed` line (Playwright prints only `passed` and `skipped` counts on success) — fails before the work for
  the AC1 reason (no baselines for 140 components).
- AC3 — mutation run of the generated tests (not a new test): with `background: transparent;` in
  `badge.css`, `make test-visual` exits non-zero and its failed list has a line starting `[light]` and
  one starting `[dark]` that each end in `› badge`; record the full failed list in the report, then revert and confirm
  a clean run — fails before the work because no `badge` test exists.
- AC5 — inside `capture`, the count assertion becomes
  `` await expect(section.locator(".g-example"), `${slug}: expected ${component.examples.length} examples`).toHaveCount(component.examples.length, { timeout: EXAMPLES_TIMEOUT_MS }); ``
  with `const EXAMPLES_TIMEOUT_MS = 15_000;` — verified once by temporarily passing
  `component.examples.length + 1` for `badge`: `make test-visual FILTER=badge` fails within 15 s per
  project with `badge: expected <n> examples` in the output; then revert — fails before the work
  because T-0200's assertion has no message and uses the default 5 s timeout.

## Provides
- `tools/visual/__screenshots__/{light,dark,forced-colors}/<slug>.png` for every manifest component.
- The generated per-component tests and `every baseline belongs to a component` in
  `tools/visual/gallery.spec.ts`.
- `.gitattributes` line `tools/visual/__screenshots__/** linguist-generated=true` (`*.png binary`
  already exists).
- Guarantee: a run with no source change reports zero failures (AC2).

## Relies on
- T-0013 — the DataTable pager built on Pagination, so the data-table baselines are captured after its markup changes.
- T-0200 — `capture(page: Page, slug: string): Promise<void>`, `serveGallery(context: BrowserContext): Promise<void>`,
  the module-level `MANIFEST`, the three projects `light`, `dark`, `forced-colors`, and
  `make test-visual` / `make test-visual-update` with `FILTER`.
- T-0373 — `Navigation({ route, components }: { route: string; components: ComponentSummary[] })` in
  `apps/gallery/src/navigation.tsx`, the collapsible sidebar it renders inside `.g-sidebar`. The
  sidebar is hidden but keeps its layout box during captures, so its final shape fixes the examples
  section's width: baselines recorded before T-0373 would all change when it lands.
- T-0352 — the Suspense fallback `<p className="g-meta">Loading example…</p>` that each example in the
  Examples section shows until its lazily loaded file arrives; `capture` waits until no
  `Loading example…` text remains in the section (AC1), and the baselines are recorded against the
  lazy-loaded markup.
- T-0374 — its routes (`/` renders `HomePage`, `/brand` renders `BrandOverview`); component pages stay at
  `#/components/<slug>`.

## Contract
None: test baselines only.

## Measurement
- Runtime budget: provisional, no evidence yet: the full run should finish in under 15 minutes on
  `ubicloud-standard-2` (T-0202's job timeout is 30). Record the local wall time and the
  `du -sh tools/visual/__screenshots__` size in the report; if the size exceeds 60 MB, say so (the
  owner may then prefer Git LFS).
- Eval gate: None: not a retrieval change.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json` (component slugs and example counts) and the built gallery.
Both exist.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `tools/visual/gallery.spec.ts`, `playwright.config.ts` and `serve.ts` from T-0200 first.
2. Replace the single `button` test with the manifest loop; keep T-0200's AC3 to AC5 tests. Add the
   orphan test. Give `capture`'s count assertion the AC5 timeout and message, and add the AC1
   `Loading example…` assertion directly after it, before the `document.fonts.ready` evaluation.
3. Delete nothing by hand: run `make test-visual-update` (writes 3 × N PNGs; T-0200's three button
   baselines are reused), then `make test-visual` twice. A component that fails either run with no
   change is non-deterministic; apply the fix named for its cause:
   - an animation that `animations: "disabled"` does not stop: add a rule for its selector to
     `tools/visual/screenshot.css` setting `animation: none !important; transition: none !important;`
     (under the existing `biome-ignore` comment);
   - an example that reads `Date`: T-0200's `beforeEach` already sets `FIXED_TIME` before `capture`
     calls `goto`, so treat one that still differs as "any other cause" below;
   - an `<img>` that paints late: `capture`'s `decode` step already awaits every `document.images`, so
     treat a late image that still differs as "any other cause" below.
   Any other cause: add `const MASKS: Record<string, string[]> = {};` above `capture` in
   `gallery.spec.ts`, add the entry `"<slug>": ["<selector of the changing element>"]`, and change
   `capture`'s screenshot call to
   `` await expect(section).toHaveScreenshot(`${slug}.png`, { mask: (MASKS[slug] ?? []).map((selector) => section.locator(selector)) }); ``;
   list the component, the selector and the cause in the report as a follow-up. `maxDiffPixels` stays `0`. Report every such component and its cause.
4. Review the baselines like a designer before committing: open a sample of at least 15 PNGs across
   categories in each of the three folders (for example button, card, data-table, dialog, tabs,
   sidebar, navbar, alert, badge, calendar, hero, pricing-table, area-chart, toast, code-block).
   Light: warm paper and ink, the cyan-teal only on selection and focus. Dark: warm near-black, no
   cold greys. Forced colours: every control has a visible boundary and selected or current items are
   distinguishable. Report any example that looks broken (clipped, overlapping, unstyled); do not fix
   components here.
5. Add the `.gitattributes` line.
6. Gates: `make typecheck`, `make test`, `make lint` (unsandboxed), `make test-visual`.
7. Pitfalls: `FILTER` is a `--grep` substring, so `FILTER=badge` also runs any test whose name contains
   `badge`; that is expected. Commit the PNGs in the same commit as the spec change:
   `test: keep visual baselines for every gallery component`.

## Cancelled
The owner dropped visual regression testing on 2026-11-30 ("dont worry about visual testing"). Local Docker could not hold the pinned Playwright image.
