---
id: T-0402
title: Add the TypeSpecimen brand component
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
touches: [packages/styles/src/components/type-specimen, packages/styles/manifest.generated.json, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css]
reuses: []
profile: ""
relates_to: []
derived_from: "E-006 (brand components for the brand book) — TypeSpecimen; replaces .g-specimen in apps/gallery/src/pages/brand-pages.tsx"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app can show a typeface's role, name, font token and a sample set in that face, using `<TypeSpecimen>`.

## Out of scope
- The type scale table (sizes and line heights): stays in the gallery Typography page; T-0407 keeps it.
- Loading fonts: apps import `@jplimack/styles/fonts/*.css` (T-0011, done).
- Replacing the gallery's specimens: T-0407.

## Acceptance criteria
- AC1. Given `<TypeSpecimen role="display" name="Inter Tight" token="font-display" sample="Software that stays out of your way." />`, when it renders, then the root is a `<figure class="jp-type-specimen" data-role="display">`, and `.jp-type-specimen__sample` contains the sample text and has the inline custom property `--jp-type-specimen-font: var(--jp-font-display)`.
- AC2. Given the same props, when it renders, then the `<figcaption>` contains the role in a `.jp-badge`, the name, and `<code>--jp-font-display</code>`.
- AC3. Given no `usage`, when it renders, then the figcaption contains no `.jp-type-specimen__usage`. Positive control: with `usage="Headlines and heroes."` the same query finds it with that text.

## Cases not decided here
- An empty `sample` string: renders an empty sample line; not guarded (the type requires a string and the brand data always supplies one). None further.
- A `token` that is not a font token (e.g. `color-fg`): TypeScript accepts any `TokenName`; the browser falls back to the inherited font. Narrowing the type to font tokens is not worth a generated type; decided here: accept `TokenName`.

## Tests to write first
- AC1 — "sets the sample in the face's font token" — `packages/styles/src/components/type-specimen/type-specimen.test.tsx` (vitest `styles`; write this one first) — renders the AC1 props; asserts `container.querySelector("figure.jp-type-specimen")?.getAttribute("data-role")` equals `"display"`, and for `const sample = container.querySelector<HTMLElement>(".jp-type-specimen__sample")` that `sample?.textContent` equals `"Software that stays out of your way."` and `sample?.style.getPropertyValue("--jp-type-specimen-font")` equals `"var(--jp-font-display)"` — fails before the work because the scaffold renders a div, so the `figure` query returns null.
- AC2 — "captions the role, name and token" — same file — with `const caption = container.querySelector("figcaption")`, asserts `caption?.querySelector(".jp-badge")?.textContent` equals `"display"`, `caption?.querySelector(".jp-type-specimen__name")?.textContent` equals `"Inter Tight"` and `caption?.querySelector("code")?.textContent` equals `"--jp-font-display"` — fails before the work because the scaffold renders no `figcaption` (`caption` is null).
- AC3 — "omits usage when not given" — same file — asserts `container.querySelector(".jp-type-specimen__usage")` is null for the AC1 props, and, as the positive control in the same test, that with `usage="Headlines and heroes."` the same query's `textContent` equals `"Headlines and heroes."` — fails before the work because the positive-control render finds no `.jp-type-specimen__usage`.

## Provides
- `TypeSpecimen` from `@jplimack/styles`: `export const TypeSpecimen: ForwardRefExoticComponent<TypeSpecimenProps & RefAttributes<HTMLElement>>`.
- `export interface TypeSpecimenProps extends Omit<ComponentPropsWithoutRef<"figure">, "role"> { role: "display" | "body" | "mono"; name: string; token: TokenName; sample: string; usage?: string }` — `role` matches `BrandTypeface["role"]` in `packages/styles/src/brand/define.ts`, so a face maps field by field: `<TypeSpecimen role={face.role} name={face.name} token={face.token} sample={face.specimen} usage={face.usage} />` (do not spread `face`: its `specimen` key would land on the `figure` as an unknown attribute).
- Classes `.jp-type-specimen`, `__sample`, `__caption`, `__name`, `__token`, `__usage`; `data-role`; CSS variable `--jp-type-specimen-font`.
- Stylesheet `@jplimack/styles/css/type-specimen.css`.

## Relies on
None: uses `Badge` (`packages/styles/src/components/badge/badge.tsx`, server-safe), `token()` from `packages/styles/src/tokens/index.ts`, `withCustomProperties` from `internal/layout-style.ts`, all existing.

## Contract
New public export `TypeSpecimen`, `TypeSpecimenProps`; classes and `--jp-type-specimen-font`. The `role` prop shadows the ARIA `role` attribute of `figure` (omitted from the native props on purpose, documented in a11y). Additive (`feat:`).

## Measurement
- Benchmark: `type-specimen.css` at most 350 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/type-specimen.css | wc -c`. `make pack-check` passes.
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `packages/styles/src/components/aspect-ratio/*` (server-safe component with a custom property set from a prop) and `badge/*`. Preflight 2026-11-29: the Build notes 3 component was typechecked against `tsconfig.base.json` (tsc 7.0.2).

## Build notes
1. Read: the component contract, `packages/styles/src/components/badge/badge.tsx`, `packages/styles/src/tokens/index.ts` (`token`, `TokenName`), the current gallery version in `apps/gallery/src/pages/brand-pages.tsx` (`BrandTypographyPage`, the `.g-specimen*` rules in `apps/gallery/src/gallery.css` lines 530-555) — copy its look, then express it in tokens.
2. `make -o node_modules/.install-stamp new-component NAME=type-specimen CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `type-specimen.tsx`, server-safe. Markup:
   ```tsx
   <figure ref={ref} className={cx("jp-type-specimen", className)} data-role={role} {...rest}>
     <p className="jp-type-specimen__sample" style={withCustomProperties({ "--jp-type-specimen-font": token(fontToken) }, undefined)}>{sample}</p>
     <figcaption className="jp-type-specimen__caption">
       <Badge size="sm">{role}</Badge>
       <span className="jp-type-specimen__name">{name}</span>
       <code className="jp-type-specimen__token">--jp-{fontToken}</code>
       {usage ? <span className="jp-type-specimen__usage">{usage}</span> : null}
     </figcaption>
   </figure>
   ```
   Destructure `{ role, name, token: fontToken, sample, usage, className, ...rest }` (`token: fontToken` so it does not shadow the imported `token()` helper). Imports: `forwardRef` and `type ComponentPropsWithoutRef` from `react`, `cx` from `../../internal/cx.ts`, `withCustomProperties` from `../../internal/layout-style.ts`, `Badge` from `../badge/badge.tsx`, `token` and `type TokenName` from `../../tokens/index.ts`. `forwardRef<HTMLElement, TypeSpecimenProps>`. JSDoc: `role` "Which job the face does. Shown as a badge; display samples are set large and bold.", `name` "Typeface name, e.g. \"Inter Tight\".", `token` "Font token the sample is set in, e.g. `font-display`.", `sample` "Text set in the face.", `usage` "Where to use the face.". Component: "A typeface shown with its role, name, token and a sample."
4. `type-specimen.css`:
   - `.jp-type-specimen { display: grid; gap: var(--jp-space-3); margin: 0; padding-block: var(--jp-space-5); border-block-start: var(--jp-border-width) solid var(--jp-color-border); color: var(--jp-color-fg); }`
   - `__sample { margin: 0; font-family: var(--jp-type-specimen-font, var(--jp-font-sans)); font-size: var(--jp-text-3xl); line-height: var(--jp-leading-3xl); overflow-wrap: anywhere; }`
   - `[data-role="display"] .jp-type-specimen__sample { font-size: var(--jp-text-5xl); font-weight: var(--jp-weight-heading); letter-spacing: var(--jp-tracking-heading); line-height: var(--jp-leading-5xl); }`
   - `[data-role="mono"] .jp-type-specimen__sample { font-size: var(--jp-text-2xl); line-height: var(--jp-leading-2xl); }`
   - `__caption { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--jp-space-2) var(--jp-space-3); font-family: var(--jp-font-sans); font-size: var(--jp-text-sm); line-height: var(--jp-leading-sm); }`, `__name { font-weight: var(--jp-weight-label); }`, `__token { font-family: var(--jp-font-mono); font-size: var(--jp-text-xs); color: var(--jp-color-fg-muted); }`, `__usage { flex-basis: 100%; color: var(--jp-color-fg-muted); }`.
5. Meta: `name: "TypeSpecimen"`, `category: "brand"`, `parts: ["TypeSpecimen"]`, description "A typeface shown with its role, name, font token and a sample line set in it. Use one per face in a brand book's typography section.", a11y ["Renders a <figure> whose <figcaption> names the face, so the sample is announced with its caption.", "`role` here is the typeface's job, not an ARIA role; the element keeps its native figure role."], cssVars `--jp-type-specimen-font`: "Font stack of the sample. Set from `token`.", usage do ["Pass the font token, not a font name, so a theme that swaps the face updates the specimen."], dont ["Don't use a specimen for running text; it is set large on purpose."], `related: ["Heading", "Text", "Badge"]`, `playground: { props: { role: "body", name: "Inter Tight", token: "font-sans", sample: "Every screen should make the next action obvious." } }`.
6. Examples (3), literal props (do not import brand data into examples; these are the three `typography` entries of `packages/styles/src/brand/jplimack.ts`):
   - `Display`: `<TypeSpecimen role="display" name="Inter Tight" token="font-display" sample="Software that stays out of your way." usage="Headlines and heroes. Bold, with tight tracking." />`
   - `Body`: `<TypeSpecimen role="body" name="Inter Tight" token="font-sans" sample="Every screen should make the next action obvious." usage="Interface and body text. Regular for reading; labels are semibold, small and uppercase." />`
   - `Mono`: `<TypeSpecimen role="mono" name="JetBrains Mono" token="font-mono" sample="make ci  ·  0.1.0  ·  1,284.50" usage="Code, identifiers and figures that need to line up." />`
7. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run. The three generated files in `touches` (`manifest.generated.json`, `components/index.generated.ts`, `styles.generated.css`) are also rewritten by the other brand-component tasks built in parallel (T-0400, T-0402, T-0403, T-0404, T-0405, T-0406); never merge them by hand: after rebasing onto main, run `make -o node_modules/.install-stamp generate` and keep its output.
8. Browser check: `make gallery`, open http://localhost:5173/#/components/type-specimen and switch the scheme with the `ThemeToggle` in the gallery header. In light, the `Display` example's sample (`.jp-type-specimen__sample`) is near-black bold Inter Tight with tight tracking on the paper page and the top rule is a thin warm-grey line; in dark the sample is off-white on the dark page and the rule is still visible. In both, at preview width "Phone · 375" the display sample wraps without horizontal overflow, the `Mono` sample is set in JetBrains Mono, and in each caption the `--jp-font-*` code sits on the same baseline as the name.
9. Pitfall: `role` is omitted from the native figure props, so `...rest` never sets an ARIA role; do not add `role={role}` to the figure.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
