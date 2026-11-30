# Component contract

## The library in one paragraph

Plain CSS + design tokens (`--jp-*` custom properties), no Tailwind, no CSS-in-JS. React 18 and 19 are both supported, so use `forwardRef`, never `use()` or ref-as-prop. Strict TypeScript 7 (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly`, `verbatimModuleSyntax`); relative imports carry the `.ts`/`.tsx` extension. Behaviour and accessibility primitives come from Base UI (`@base-ui/react` 1.9.0). Its docs are on disk, one file per component: `node_modules/@base-ui/react/docs/react/components/*.md` (under `packages/styles/`). READ the relevant doc before wrapping a primitive; do not guess its API.

## Read these first (they are the pattern to copy)

- `packages/styles/src/components/button/*` : client component, `useRender`/`mergeProps`, `useDefaults`, data-attribute variants
- `packages/styles/src/components/card/*` : server-safe multi-part component
- `packages/styles/src/components/dialog/*` and `select/*` : Base UI wrappers with a portal
- `packages/styles/src/components/tabs/*` : multi-part Base UI wrapper
- `packages/styles/src/internal/define.ts` : the `defineComponent` meta shape and CATEGORIES
- `packages/styles/src/tokens/tokens.generated.css` : every token that exists. Use only tokens in this file.
- `packages/styles/src/manifest.test.tsx` : the generated tests every example must pass
- `Makefile`

## Commands (always through make)

If a make target tries to run `pnpm install` and fails with "operation not permitted", dependencies are already installed: run the target as `make -o node_modules/.install-stamp <target>`.

Run from the repository root, or from your worktree's root; `make` uses the pinned tools in that
checkout's `bin/`, installed when the worktree was set up.

- `make new-component NAME=<kebab-slug> CATEGORY=<category>` scaffolds a folder and regenerates.
- `make generate` after adding/removing files, parts or examples.
- `make typecheck` and `make test` (the whole suite takes ~15s; there is no per-component filter because examples are tested by one generated suite).
- Never edit `*.generated.*` files; `make generate` owns them.
- Do not run `make lint` or `make fmt` (they need access you do not have). Write code formatted the way Biome would: 2-space indent, double quotes, semicolons, trailing commas, 100-column lines, sorted imports.
- Apart from the install-stamp case above, if a command fails with "operation not permitted", do not work around it; note it in your report and continue with what you can verify.

## Folder contract (one folder per component: `packages/styles/src/components/<slug>/`)

- `<slug>.tsx` : the component(s). Every exported part has an exported `<Part>Props` interface. EVERY prop has a JSDoc description; props with defaults carry `@default` matching the code exactly. The component function has a one-line JSDoc.
- `<slug>.css` : plain CSS, class prefix `jp-<slug>`, BEM-ish parts `jp-<slug>__part`. No `@layer` (the build adds it). No `@import`.
- `<slug>.meta.ts` : `defineComponent({...})` with name, category, description, `parts` (every exported part, root first), real `a11y` notes, `cssVars`, `usage.do/dont`, `related`, and `playground` when the root part is meaningfully tweakable.
- `<slug>.examples.tsx` : 3 to 6 examples, each `export function Name() { ... }` with no props, importing from `./<slug>.tsx` (and other components by relative path). Realistic content, not lorem ipsum. Each must render on the server (`renderToString`), on the client, and pass axe with zero violations.
- Optional `<slug>.playground.tsx`: `export function Playground(props: <Root>Props) { return ( <Root {...props}>…</Root> ); }`: one composed tree, no hooks, `{...props}` exactly once on the root part. Requires `playground` in the meta without `children`. Add one for every multi-part component whose root alone renders nothing useful.
- `index.ts` : named exports of every part and every Props type.
- Optional `<slug>.test.tsx` for behaviour the generated suite cannot see (keyboard, callbacks, controlled state). Testing Library + `userEvent` (named import from `@testing-library/user-event`) + vitest. No sleeps or timers. One behaviour per test, named after the scenario.

## Rules learned the hard way (a strict reviewer enforces all of these)

1. Server-safety: a component with no hooks, no event handlers and no Base UI stays free of `"use client"` so it renders in React Server Components. Do NOT call `useDefaults` in such a component. Interactive components start with `"use client";` and call `useDefaults("<Name>", props)` on the root part.
2. Variants are props mapped to `data-*` attributes (`data-variant`, `data-size`, `data-tone`) and styled in CSS. No class-name concatenation for variants, no inline styles for variants.
3. Component-level CSS variables use a fallback: `border-radius: var(--jp-<slug>-radius, var(--jp-radius-md));`. Document each in `cssVars`.
4. Colours come only from semantic tokens (`--jp-color-*`, and `--jp-chart-*` for data series); never hex, never primitive ramp steps. Light/dark then works with no extra CSS. Spacing, radius, type, shadow, motion and z-index come from tokens too. No magic numbers; where a raw number is unavoidable in TS, name it as a constant.
5. Never use a class name containing `jp-theme-` (it is reserved for theme scopes and would reset tokens).
6. Every interactive element has a visible `:focus-visible` style using `var(--jp-ring-width)` and `var(--jp-color-ring)`.
7. State selectors must not out-rank each other by accident: an invalid/selected state must still show while hovered. Check specificity.
8. Add `@media (forced-colors: active)` rules wherever state is conveyed only by background or box-shadow (selected, checked, highlighted, indicator). Use system colours (`Highlight`, `HighlightText`, `CanvasText`).
9. Motion uses `var(--jp-duration-*)` and `var(--jp-ease-*)`. Infinite animations need a `@media (prefers-reduced-motion: reduce)` alternative (a global rule already cuts durations to 1ms and iteration count to 1).
10. Anything portalled (popups, overlays) exposes a `container?: HTMLElement | null` prop forwarded to the Base UI Portal, exactly as `select.tsx` and `dialog.tsx` do, so it can live inside a themed subtree.
11. A disabled or loading control must actually block its handler, including when `render` swaps the element (see `button.tsx`).
12. User-visible strings the component supplies itself (close labels, "Loading") are props with English defaults so apps can translate them.
13. No `dangerouslySetInnerHTML`, no `eval`, no `innerHTML`. No unescaped interpolation into CSS or HTML strings.
14. No dead code, no unused exports, no helpers with a single trivial caller, no comments that restate the code. Comments explain why, not what.
15. Do not edit shared files (`internal/*`, `hooks/*`, `theme/*`, `tokens/*`, `base/*`, `tools/*`, `Makefile`, any `package.json`, other components). In `*.examples.tsx`, use lucide-react icons (`import { PlusIcon } from "lucide-react"`, written `<PlusIcon size="1em" aria-hidden />`). Inside a component's own code, use `internal/icons.tsx`: it already has many icons, import from it. For an icon it lacks, add it to a new file `packages/styles/src/internal/icons-<your-batch>.tsx` in the same style (24x24 viewBox, `currentColor`, `aria-hidden`); it gets merged into icons.tsx later. For controlled/uncontrolled state use `useControllableState` from `hooks/use-controllable-state.ts`; do not write your own. If you genuinely need a change to a shared file or a new dependency, do NOT make it: describe it precisely in your report.
16. `ls packages/styles/src/components` before building anything, and reuse what exists (Button, IconButton, Field, Popover, Drawer, ScrollArea, VisuallyHidden, Stack and many more) instead of re-styling it. A form-like control must work inside `Field` (see `components/field/field.tsx`: `useFieldBinding` / `useFieldControlProps`).
17. Compose existing components instead of re-styling: e.g. an IconButton builds on Button's classes/behaviour, a Field wires `htmlFor`/`aria-describedby` for Input/Select.
18. Logical properties (`padding-inline`, `margin-block`, `inset-inline-start`) so RTL works.

## Definition of done

`make generate && make typecheck && make test` all pass in your worktree with every component in your batch present. Then report:

- the list of component slugs you created, with parts
- any shared-file change or dependency you need (exact file, exact change)
- anything you could not verify, stated plainly
- any place you deviated from this brief and why

Do not report success for anything you did not run.

## Extra rules from the last round

- A portal target element must have no React-rendered children (React warns when it renders text into a portal container).
- jsdom's axe cannot scan iframes; use `<video>` or an image placeholder in examples.
- `biome-ignore` comments that suppress nothing are lint errors. Only add one when you are sure the rule fires; `noArrayIndexKey` does not fire on fixed-length `Array.from` lists.
- The generated suite opens every `aria-haspopup` element and closed `button[aria-expanded]` and runs axe on the whole document. For a popup that opens on hover, focus or right-click, write a behaviour test that opens it and asserts `axeViolations(document.body)` is empty, and test its roles and labels as before.
