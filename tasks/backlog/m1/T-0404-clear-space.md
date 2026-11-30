---
id: T-0404
title: Add the ClearSpace brand component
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
touches: [packages/styles/src/components/clear-space, packages/styles/manifest.generated.json, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css]
reuses: []
profile: ""
relates_to: []
derived_from: "E-006 (brand components for the brand book) — ClearSpace; replaces .g-clear-space in apps/gallery/src/pages/brand-pages.tsx"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app can show the protected empty zone around a logo at a stated size, using `<ClearSpace>`.

## Out of scope
- Computing the clear space from the artwork's geometry: the caller passes the length (the gallery passes half the rendered mark height, T-0407).
- Replacing the gallery's clear-space figure: T-0407.

## Acceptance criteria
- AC1. Given `<ClearSpace space="1.5rem"><svg aria-hidden="true" /></ClearSpace>`, when it renders, then the root is a `<figure class="jp-clear-space">`, `.jp-clear-space__zone` has the inline custom property `--jp-clear-space-size: 1.5rem`, and the svg sits inside `.jp-clear-space__artwork` inside the zone.
- AC2. Given no `space` (and again given `space=""`), when it renders, then `.jp-clear-space__zone` has no inline `--jp-clear-space-size` (the CSS fallback `var(--jp-space-6)` applies). Positive control: AC1's render, read through the same `style.getPropertyValue("--jp-clear-space-size")`, returns `1.5rem`.
- AC3. Given `caption="Keep half the mark's height clear on every side."`, when it renders, then a `<figcaption class="jp-clear-space__caption">` holds that text; with no caption there is no figcaption. Positive control: the first render's `querySelector("figcaption")` is non-null.

## Cases not decided here
- `space=""`: treated as absent (`withCustomProperties` drops `undefined` only, so the component maps `""` to `undefined` before passing it); decided by AC2's second render.
- Several children: all sit inside the artwork box in a row; allowed, no criterion.

## Tests to write first
- AC1 — "frames the artwork in a zone of the given size" — `packages/styles/src/components/clear-space/clear-space.test.tsx` (vitest `styles`; write this one first) — renders the AC1 JSX; asserts `container.firstElementChild?.tagName` equals `"FIGURE"`, `container.querySelector<HTMLElement>(".jp-clear-space__zone")?.style.getPropertyValue("--jp-clear-space-size")` equals `"1.5rem"`, and `container.querySelector(".jp-clear-space__zone > .jp-clear-space__artwork > svg")` is non-null — fails before the work because the scaffold renders a div with no zone (the zone query returns null).
- AC2 — "falls back to the token when no size is given" — same file — for `<ClearSpace><svg aria-hidden="true" /></ClearSpace>` and for `space=""`, asserts the zone exists and `zone.style.getPropertyValue("--jp-clear-space-size")` equals `""`; positive control in the same test: the AC1 render's same call returns `"1.5rem"` — fails before the work because no `.jp-clear-space__zone` exists, so the existence assertion fails.
- AC3 — "captions the rule only when given" — same file — asserts `container.querySelector("figcaption.jp-clear-space__caption")?.textContent` equals `"Keep half the mark's height clear on every side."` for the AC3 render, and `container.querySelector("figcaption")` is null without `caption` — fails before the work because the scaffold renders no `figcaption`.

## Provides
- `ClearSpace` from `@jplimack/styles`: `export const ClearSpace: ForwardRefExoticComponent<ClearSpaceProps & RefAttributes<HTMLElement>>`.
- `export interface ClearSpaceProps extends ComponentPropsWithoutRef<"figure"> { space?: string; caption?: ReactNode }`.
- Classes `.jp-clear-space`, `__zone`, `__artwork`, `__caption`; CSS variable `--jp-clear-space-size`.
- Stylesheet `@jplimack/styles/css/clear-space.css`.

## Relies on
None: uses `internal/cx.ts` and `internal/layout-style.ts`.

## Contract
New public export `ClearSpace`, `ClearSpaceProps`; classes and `--jp-clear-space-size`. Additive (`feat:`).

## Measurement
- Benchmark: `clear-space.css` at most 300 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/clear-space.css | wc -c`. `make pack-check` passes.
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `packages/styles/src/components/aspect-ratio/*` (server-safe component with a custom property set from a prop). Preflight 2026-11-29: the Build notes 3 component was typechecked against `tsconfig.base.json` (tsc 7.0.2), and the AC2 `space=""` assertion was run in jsdom against that markup.

## Build notes
1. Read: the component contract; the gallery version (`apps/gallery/src/pages/brand-pages.tsx` "Clear space" section and `.g-clear-space*` in `apps/gallery/src/gallery.css` lines 454-476). Do NOT copy its `repeating-linear-gradient` hatch: the owner rejects gradients; the zone is a dashed outline on a flat tint.
2. `make -o node_modules/.install-stamp new-component NAME=clear-space CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `clear-space.tsx`, server-safe. `forwardRef<HTMLElement, ClearSpaceProps>`; destructure `{ space, caption, className, children, ...rest }`; imports `forwardRef`, `type ComponentPropsWithoutRef`, `type ReactNode` from `react`, `cx` from `../../internal/cx.ts`, `withCustomProperties` from `../../internal/layout-style.ts`. Markup:
   ```tsx
   <figure ref={ref} className={cx("jp-clear-space", className)} {...rest}>
     <div className="jp-clear-space__zone" style={withCustomProperties({ "--jp-clear-space-size": space || undefined }, undefined)}>
       <div className="jp-clear-space__artwork">{children}</div>
     </div>
     {caption ? <figcaption className="jp-clear-space__caption">{caption}</figcaption> : null}
   </figure>
   ```
   JSDoc: `space` "Width of the protected zone on every side, as a CSS length. Defaults to --jp-space-6." (no `@default` tag: the default lives in CSS), `caption` "The clear-space rule in words.". Children are the artwork; document in the component JSDoc: "Shows the empty zone that must surround a logo."
4. `clear-space.css`:
   - `.jp-clear-space { display: grid; justify-items: center; gap: var(--jp-space-3); margin: 0; padding: var(--jp-space-8); border-radius: var(--jp-radius-lg); background: var(--jp-color-bg-subtle); }`
   - `__zone { display: inline-flex; padding: var(--jp-clear-space-size, var(--jp-space-6)); outline: var(--jp-border-width) dashed var(--jp-color-border-strong); outline-offset: 0; background: var(--jp-color-bg-muted); }`
   - `__artwork { display: inline-flex; gap: var(--jp-space-2); background: var(--jp-color-bg); box-shadow: 0 0 0 var(--jp-border-width) var(--jp-color-border); }`
   - `__artwork svg { display: block; inline-size: auto; }`
   - `__caption { color: var(--jp-color-fg-muted); font-family: var(--jp-font-sans); font-size: var(--jp-text-sm); line-height: var(--jp-leading-sm); text-align: center; }`
   - `@media (forced-colors: active) { .jp-clear-space__artwork { outline: var(--jp-border-width) solid CanvasText; } }` (the artwork's edge is drawn with box-shadow, which forced colours removes).
5. Meta: `name: "ClearSpace"`, `category: "brand"`, `parts: ["ClearSpace"]`, description "Shows the protected empty zone around a logo, drawn to scale with a dashed outline. Use it in brand books next to the clear-space rule.", a11y ["Renders a <figure>; give the artwork inside an accessible name, or hide it and let the caption describe the rule.", "The zone is decorative; state the rule in `caption` or nearby text."], cssVars `--jp-clear-space-size` "Width of the zone. Set by `space`; defaults to --jp-space-6.", usage do ["Set `space` from the artwork's own size, e.g. half the rendered mark height."], dont ["Don't use ClearSpace as a general frame for images."], `related: ["Logo"]`, no playground (the content is the child).
6. Examples (3). Import `Logo` from `../logo/logo.tsx`.
   - `MarkClearSpace`: `<ClearSpace space="1.5rem" caption="Keep empty space equal to half the mark's height on every side."><Logo variant="mark" height="3rem" label="JPlimack mark" /></ClearSpace>`
   - `LockupClearSpace`: `<ClearSpace space="1rem" caption="The primary lockup keeps half its height clear."><Logo variant="primary" height="2rem" label="JPlimack" /></ClearSpace>`
   - `DefaultSpace`: `<ClearSpace><Logo variant="wordmark" height="2rem" label="JPlimack wordmark" /></ClearSpace>` (no `space`, no caption).
7. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run. The three generated files in `touches` (`manifest.generated.json`, `components/index.generated.ts`, `styles.generated.css`) are also rewritten by the other brand-component tasks built in parallel (T-0400, T-0402, T-0403, T-0404, T-0405, T-0406); never merge them by hand: after rebasing onto main, run `make -o node_modules/.install-stamp generate` and keep its output.
8. Browser check: `make gallery`, open http://localhost:5173/#/components/clear-space and switch the scheme with the `ThemeToggle` in the gallery header. In the `MarkClearSpace` example, light: a pale tinted stage, inside it a dashed darker-grey outline (`.jp-clear-space__zone`), a slightly darker flat zone, and the mark on a paper-coloured box 1.5rem in from the outline on every side; dark: the same structure in dark tints, with the dashed outline still clearly visible against the stage. No hatching or gradient in either scheme. In DevTools Rendering, set "Emulate CSS media feature forced-colors" to `active`: the artwork box keeps a visible solid edge.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
