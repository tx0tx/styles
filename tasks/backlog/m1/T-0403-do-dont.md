---
id: T-0403
title: Add the DoDont brand component
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/do-dont, packages/styles/manifest.generated.json, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css]
reuses: []
profile: ""
relates_to: []
derived_from: "E-006 (brand components for the brand book) — DoDont; replaces DoDont in apps/gallery/src/ui.tsx"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app can mark guidance as the right or the wrong way, with an optional visual example, using `<DoDont>`.

## Out of scope
- Pairing a do with a don't side by side: callers place two in a grid (`g-grid-2` in the gallery, `Grid` in apps).
- Replacing the gallery's DoDont in brand pages and component pages: T-0407.

## Acceptance criteria
- AC1. Given `<DoDont kind="do">Saved.</DoDont>`, when it renders, then the root has `data-kind="do"`, its `.jp-do-dont__tag` reads "Do" and contains an `svg` with `aria-hidden="true"`, and `.jp-do-dont__body` contains "Saved.".
- AC2. Given `kind="dont"` with no `label`, when it renders, then the tag reads "Don't"; given `kind="dont" label="Avoid"`, then the tag reads "Avoid".
- AC3. Given no `example`, when it renders, then there is no `.jp-do-dont__example`. Positive control: with `example={<span>sample</span>}` the same query finds the element and it precedes the tag in document order.

## Cases not decided here
- Empty children: renders the tag with an empty body; allowed (an `example` alone can carry the guidance). None further.

## Tests to write first
- AC1 — "tags right-way guidance as Do with an icon" — `packages/styles/src/components/do-dont/do-dont.test.tsx` (vitest `styles`; write this one first) — renders `<DoDont kind="do">Saved.</DoDont>`; asserts `container.firstElementChild?.getAttribute("data-kind")` equals `"do"`, `container.querySelector(".jp-do-dont__tag")?.textContent` equals `"Do"`, `container.querySelector(".jp-do-dont__tag svg")?.getAttribute("aria-hidden")` equals `"true"`, and `container.querySelector(".jp-do-dont__body")?.textContent` equals `"Saved."` — fails before the work because the scaffold has no `.jp-do-dont__tag` (the query returns null).
- AC2 — "labels wrong-way guidance and accepts a translated label" — same file — asserts the tag's `textContent` equals `"Don't"` for `<DoDont kind="dont">x</DoDont>` and `"Avoid"` for `<DoDont kind="dont" label="Avoid">x</DoDont>` — fails before the work because there is no tag (`textContent` of null).
- AC3 — "shows a visual example only when given" — same file — asserts `container.querySelector(".jp-do-dont__example")` is null for the AC1 render; positive control in the same test: with `example={<span>sample</span>}`, `const example = container.querySelector(".jp-do-dont__example")` is non-null, its `textContent` equals `"sample"`, and `expect((example?.compareDocumentPosition(container.querySelector(".jp-do-dont__tag") as Element) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(Node.DOCUMENT_POSITION_FOLLOWING)` (the tag comes after the example) — fails before the work because the positive-control query returns null.

## Provides
- `DoDont` from `@jplimack/styles`: `export const DoDont: ForwardRefExoticComponent<DoDontProps & RefAttributes<HTMLDivElement>>`.
- `export interface DoDontProps extends ComponentPropsWithoutRef<"div"> { kind: "do" | "dont"; label?: string; example?: ReactNode }`.
- Classes `.jp-do-dont`, `__example`, `__tag`, `__body`; `data-kind`; CSS variable `--jp-do-dont-radius`.
- Stylesheet `@jplimack/styles/css/do-dont.css`.

## Relies on
None: uses `CheckIcon` and `CloseIcon` from `packages/styles/src/internal/icons.tsx`, which exist.

## Contract
New public export `DoDont`, `DoDontProps`; classes and `--jp-do-dont-radius`. Additive (`feat:`).

## Measurement
- Benchmark: `do-dont.css` at most 350 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/do-dont.css | wc -c`. `make pack-check` passes.
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `packages/styles/src/components/badge/*` (server-safe component with a data-attribute variant). Preflight 2026-11-29: the Build notes 3 component and the `WithExample` example were typechecked against `tsconfig.base.json` (tsc 7.0.2), and the AC3 order assertion was run in jsdom against that markup.

## Build notes
1. Read: the component contract, the gallery version (`apps/gallery/src/ui.tsx` `DoDont`, `apps/gallery/src/gallery.css` `.g-dodont*` lines 375-399), `packages/styles/src/internal/icons.tsx` (`CheckIcon`, `CloseIcon`).
2. `make -o node_modules/.install-stamp new-component NAME=do-dont CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `do-dont.tsx`, server-safe. Constant `const DEFAULT_LABELS = { do: "Do", dont: "Don't" } as const;`. Markup:
   ```tsx
   <div ref={ref} className={cx("jp-do-dont", className)} data-kind={kind} {...rest}>
     {example ? <div className="jp-do-dont__example">{example}</div> : null}
     <span className="jp-do-dont__tag">{kind === "do" ? <CheckIcon aria-hidden="true" /> : <CloseIcon aria-hidden="true" />}{label ?? DEFAULT_LABELS[kind]}</span>
     <div className="jp-do-dont__body">{children}</div>
   </div>
   ```
   The internal `Icon` base already sets `aria-hidden="true"` (`internal/icons.tsx` line 16); pass it explicitly anyway so the intent is visible at the call site. Destructure `{ kind, label, example, className, children, ...rest }`; imports: `forwardRef`, `type ComponentPropsWithoutRef`, `type ReactNode` from `react`, `cx` from `../../internal/cx.ts`, `CheckIcon` and `CloseIcon` from `../../internal/icons.tsx`. JSDoc: `kind` "Whether this shows the right way or the wrong way.", `label` "Tag text, for translation. Defaults to \"Do\" or \"Don't\" following `kind`." (no `@default` tag, because the default depends on `kind`), `example` "A visual example shown above the tag, such as a logo on a busy background.". Component: "Guidance marked as the right or the wrong way."
4. `do-dont.css` (structure, not decoration):
   - `.jp-do-dont { display: grid; align-content: start; gap: var(--jp-space-2); padding: var(--jp-space-3) var(--jp-space-4); border: var(--jp-border-width) solid var(--jp-color-border); border-inline-start: calc(var(--jp-border-width) * 3) solid var(--jp-color-success); border-radius: var(--jp-do-dont-radius, var(--jp-radius-sm)); background: var(--jp-color-surface); color: var(--jp-color-fg); font-family: var(--jp-font-sans); font-size: var(--jp-text-sm); line-height: var(--jp-leading-sm); }`
   - `[data-kind="dont"] { border-inline-start-color: var(--jp-color-danger); }`
   - `__tag { display: inline-flex; align-items: center; gap: var(--jp-space-1); justify-self: start; padding: var(--jp-space-0-5) var(--jp-space-2); border-radius: var(--jp-radius-sm); background: var(--jp-color-success-subtle); color: var(--jp-color-success-subtle-fg); font-size: var(--jp-text-xs); font-weight: var(--jp-weight-label); letter-spacing: var(--jp-tracking-label); text-transform: var(--jp-case-label); }` and `[data-kind="dont"] .jp-do-dont__tag { background: var(--jp-color-danger-subtle); color: var(--jp-color-danger-subtle-fg); }` (both are required AA pairs in `CONTRAST_PAIRS`).
   - `__tag svg { inline-size: 1em; block-size: 1em; }`
   - `__example { display: grid; place-items: center; min-block-size: var(--jp-space-24); padding: var(--jp-space-4); border-radius: var(--jp-radius-sm); background: var(--jp-color-bg-subtle); }`
   - `__body > :first-child { margin-block-start: 0; } __body > :last-child { margin-block-end: 0; }`
   - `@media (forced-colors: active) { .jp-do-dont__tag { border: var(--jp-border-width) solid CanvasText; } }` (the tag fill is lost in forced colours; the border keeps it a chip; the text already states the kind).
5. Meta: `name: "DoDont"`, `category: "brand"`, `parts: ["DoDont"]`, description "Guidance marked as the right or the wrong way, with an optional visual example. Use pairs in brand books, usage docs and writing guides.", a11y ["The kind is stated in text (Do / Don't), never by colour alone; the icon is hidden from assistive technology.", "Translate the tag with `label`.", "An `example` is content: give images inside it alt text."], cssVars `--jp-do-dont-radius`: "Corner radius. Defaults to --jp-radius-sm.", usage do ["Pair each don't with the do that replaces it."], dont ["Don't use DoDont for status messages; use Alert or Callout."], `related: ["Callout", "Alert"]`, `playground: { props: { kind: "do" }, children: "Lead with the point." }`.
6. Examples (4). `Pair`, `TranslatedLabels` and `Vocabulary` each wrap their two cards in `<div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "var(--jp-space-4)" }}>`:
   - `Pair`: `<DoDont kind="do">Your export is ready. It has 1,204 rows.</DoDont>` and `<DoDont kind="dont">We're pleased to let you know that the export process you started has now finished.</DoDont>`.
   - `WithExample`: `<DoDont kind="dont" example={<Logo variant="mark" height="2.5rem" style={{ transform: "skewX(-12deg)" }} label="Skewed logo" />}>Don't stretch, rotate or skew the logo.</DoDont>`, importing `Logo` from `../logo/logo.tsx`.
   - `TranslatedLabels`: the wrapper also gets `lang="fr"`; `<DoDont kind="do" label="À faire">Votre export est prêt. Il contient 1 204 lignes.</DoDont>` and `<DoDont kind="dont" label="À éviter">Nous avons le plaisir de vous informer que l'export que vous avez lancé est terminé.</DoDont>`.
   - `Vocabulary`: `<DoDont kind="do">sign in · delete · set up</DoDont>` and `<DoDont kind="dont">login · terminate · leverage</DoDont>`.
7. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run. The three generated files in `touches` (`manifest.generated.json`, `components/index.generated.ts`, `styles.generated.css`) are also rewritten by the other brand-component tasks built in parallel (T-0400, T-0402, T-0403, T-0404, T-0405, T-0406); never merge them by hand: after rebasing onto main, run `make -o node_modules/.install-stamp generate` and keep its output.
8. Browser check: `make gallery`, open http://localhost:5173/#/components/do-dont and switch the scheme with the `ThemeToggle` in the gallery header. In the `Pair` example, light: the Do card has a green start rule and a pale-green tag chip with dark-green "DO" text (uppercase, because the default theme sets `--jp-case-label: uppercase`; the DOM text stays "Do"), the Don't card a red rule and pale-red chip, both on a white surface; dark: the same rules in the dark-scheme green and red, the chips are deep tints with light text, both on the dark surface, and the tag text is still clearly readable. In `WithExample` the skewed mark sits centred in the tinted example panel above the tag in both schemes. Then, in DevTools Rendering, set "Emulate CSS media feature forced-colors" to `active`: each tag keeps a visible 1 px border.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
