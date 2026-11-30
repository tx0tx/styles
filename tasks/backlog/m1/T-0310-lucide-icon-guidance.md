---
id: T-0310
title: Document lucide-react as the optional icon set
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: ""
implements: []
depends_on: []
awaits: [D-005]
lanes: []
touches: [packages/styles/package.json, pnpm-lock.yaml, packages/styles/src/package.test.ts, packages/styles/src/components/button/button.examples.tsx, packages/styles/src/components/button/button.test.tsx, packages/styles/manifest.generated.json, packages/mcp/src/guide.ts, packages/mcp/src/setup-guide.ts, packages/mcp/src/guide.test.ts, apps/gallery/src/docs/project-page.tsx, apps/gallery/src/docs/pages.test.tsx]
reuses: []
profile: ""
relates_to: [T-0311]
derived_from: "D-005 answer A — lucide-react as an optional peer, documented; components accept any icon node"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
An app developer or agent learns from the setup guide and the gallery to pass lucide-react icons, sized `1em`, to any component prop that takes an icon.

## Out of scope
- Replacing the internal icons used by existing component examples (whose published snippets import names the package does not export) — T-0311.
- Exporting the library's internal icons — rejected by D-005 (option B).
- Any component code change: every icon slot already takes `ReactNode` (verified in the manifest: `Button.startIcon`/`endIcon`, `IconButton.children`, `Alert.icon`, `Banner.icon`, `Callout.icon`, `BottomNavItem.icon`, `CommandPaletteItem.icon`, `EmptyState.icon`, `Fab.icon`, `Feature.icon`, `ListItem.icon`, `SidebarItem.icon`, `Tag.icon`, `TimelineItem.icon`, `TreeItem.icon`).

## Acceptance criteria
- AC1. Given `packages/styles/package.json`, then `peerDependencies["lucide-react"]` is `">=0.400.0"`, `peerDependenciesMeta["lucide-react"].optional` is `true`, and `devDependencies["lucide-react"]` is an exact version (no range characters).
- AC2. Given the existing Button example `Tones` (`button.examples.tsx` already has six examples, the contract's maximum, so no new example is added), when it renders, then its "Save changes" button has `startIcon={<SaveIcon size="1em" aria-hidden />}` and its "Continue" button `endIcon={<ArrowRightIcon size="1em" aria-hidden />}`, the example contains exactly two `<svg>` elements, and each carries `aria-hidden="true"` and `width="1em"`. The generated suite still renders `Tones` on the server and client with zero axe violations.
- AC3. Given `setupGuide("4", false)`, then it contains the heading `## Icons` (unnumbered) before `## Rules for writing UI with this library`, and the text `size="1em"` and `aria-hidden`. Positive control: `setupGuide` already contains the rules heading, so the order check can find both headings.
- AC4. Given the gallery "Using it in a project" page (`ProjectPage`, route `#/docs/project`), when it renders on the server, then the HTML contains `<h2 id="guide-icons">Icons</h2>`; the existing `pages.test.tsx` single-h1 and axe checks still pass.
- AC5 (regression guard; it passes before the work as well). Given the packed library, when `make test-consumers` runs, then it still passes, proving the main entry builds in fixture apps that do not install lucide-react.

## Cases not decided here
- Icon-only buttons: covered by the guide's existing rule ("every icon-only button needs an `aria-label`"), repeated in the icons section.
- Icons that convey meaning on their own (not decorative) — the section says to give them `aria-label` and drop `aria-hidden`; no example is added.

## Tests to write first
Write AC1 first: it needs only the `package.json` edit.

- AC1 — "declares lucide-react as an optional peer with a pinned dev copy" — new `packages/styles/src/package.test.ts` (vitest project `styles`). It imports `import pkg from "../package.json" with { type: "json" };` (the same import-attribute form `manifest.test.tsx` uses for the manifest) and asserts `expect(pkg.peerDependencies["lucide-react"]).toBe(">=0.400.0")`, `expect(pkg.peerDependenciesMeta["lucide-react"].optional).toBe(true)` and `expect(pkg.devDependencies["lucide-react"]).toMatch(/^\d+\.\d+\.\d+$/)` — fails until done because `package.json` has no `lucide-react` key (and `make typecheck` reports the missing property).
- AC2 — "Button icons are decorative and follow the font size" — add to the existing `describe("Button")` in `packages/styles/src/components/button/button.test.tsx` (vitest project `styles`): `import { Tones } from "./button.examples.tsx";`, `const { container } = render(<Tones />);`, `const icons = Array.from(container.querySelectorAll("svg"));`, then `expect(icons).toHaveLength(2)` and, for each, `expect(icon.getAttribute("aria-hidden")).toBe("true")` and `expect(icon.getAttribute("width")).toBe("1em")` — fails until done because `Tones` renders no `svg` today (length `0`). The server render and axe checks of `Tones` come from the generated suite in `packages/styles/src/manifest.test.tsx`, which already lists it.
- AC3 — "the setup guide explains icons before the rules" — add to `describe("setupGuide")` in `packages/mcp/src/guide.test.ts` (vitest project `mcp`): `const guide = setupGuide("4", false);` then `expect(guide).toContain("\n## Icons\n")`, `expect(guide.indexOf("\n## Icons\n")).toBeLessThan(guide.indexOf("## Rules for writing UI with this library"))`, `expect(guide).toContain('size="1em"')` and `expect(guide).toContain("aria-hidden")` — fails until done because `## Icons` is absent.
- AC4 — "the project page explains icons" — add to `apps/gallery/src/docs/pages.test.tsx` (vitest project `docs`) a separate `it` outside the `describe.each`: `expect(renderToString(<ProjectPage />)).toContain('<h2 id="guide-icons">Icons</h2>')` — fails until done because the page has no Icons section (`GuideSectionView` renders `<h2 id="guide-<section id>">`).
- AC5 — regression guard, not a test written first — `make test-consumers` (Build notes 8) exits 0 before and after the change; it cannot fail first, because today no fixture installs lucide-react and none needs it. It guards that the new optional peer does not become required.

## Provides
- `lucide-react` as an optional peer and exact-pinned devDependency of `@jplimack/styles` (T-0311 and the recipe tasks import it in examples).
- `export const iconsSection: GuideSection` in `packages/mcp/src/guide.ts` (id `"icons"`, title `"Icons"`).
- Button example `Tones` in `packages/styles/src/components/button/button.examples.tsx` shows `startIcon` and `endIcon` with lucide icons (AC2).
- The rule every later example follows: lucide icons are written `<NameIcon size="1em" aria-hidden />` and imported from `"lucide-react"` using the `<Name>Icon` export names (`SaveIcon`, `ArrowRightIcon`).

## Relies on
- D-005 — answered A ("owner delegated: go with recommendations", 2026-11-29). Option A is "lucide-react as an optional peer, documented", so the answer is the approval to add `lucide-react` as an optional peer and an exact-pinned devDependency. No other dependency is approved by it.

## Contract
`@jplimack/styles` gains an optional peer dependency `lucide-react >=0.400.0`. Additive: apps that do not install it see no change (AC5). No export, prop, token, class or CSS variable changes.

## Measurement
- Size: none for the main entry (it never imports lucide-react); `make pack-check` budgets unchanged.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Awaits D-005 (answered: A, lucide-react as an optional peer). Under A this task is as written. Under B
(export the internal icons) AC1 and AC2 would be replaced by new exports from `internal/icons.tsx` and
lucide-react would not be added; under C (no guidance) the task would be cancelled. Neither applies.

Preflight 2026-11-29: `button.examples.tsx` has six examples today (`Variants`, `Tones`, `Sizes`, `Loading`, `AsLink`, `Disabled`), so the icons go into `Tones` rather than a seventh example; the AC1 `package.json` import and its three assertions were typechecked against `tsconfig.base.json` (tsc 7.0.2) with a stand-in `package.json`; `setupGuide`, `renderSection`, `chartsSection`, `rulesSection`, `serverClientSection` and `GuideSectionView`'s `guide-<id>` heading id exist as described. Not verified: lucide-react's rendered attributes, because the package is not installed yet.

## Build notes
This is the first task of its shape (an optional peer plus a guide section); `chartsSection` in `packages/mcp/src/guide.ts` is the nearest pattern for the prose.

1. Read `packages/styles/package.json` (`peerDependencies`, `peerDependenciesMeta`, `devDependencies` — keep keys sorted), `packages/styles/src/components/button/button.examples.tsx` and `button.tsx`, `packages/mcp/src/guide.ts` (`chartsSection`, `rulesSection`, helpers), `packages/mcp/src/setup-guide.ts`, `apps/gallery/src/docs/project-page.tsx`.
2. Version: run `./bin/pnpm-12.23.0 view lucide-react version` (needs an unsandboxed run: the sandbox blocks the npm cache) and write that exact version in `devDependencies`; add `"lucide-react": ">=0.400.0"` to `peerDependencies` and `"lucide-react": { "optional": true }` to `peerDependenciesMeta`. Then `make install` (unsandboxed; it updates `pnpm-lock.yaml`, which must be committed because CI installs with `--frozen-lockfile`). If the unsandboxed run is refused, stop here: report AC1, AC2, AC3, AC4 and AC5 as not run and name the two commands that need permission.
3. Why `size="1em"`: icon slots set `font-size` (for example `.jp-sidebar__icon { font-size: var(--jp-text-lg) }`) and the internal icons in `packages/styles/src/internal/icons.tsx` are `width="1em" height="1em"`; lucide's default is 24px, which would ignore the slot. `aria-hidden` is written explicitly so the guidance does not depend on lucide's version.
4. Edit the existing `Tones` example (the example imports `lucide-react` directly; examples are excluded from the build by `packages/styles/tsconfig.build.json`, so the main entry still never imports it). The file's imports become, in this order (Biome sorts `lucide-react` before `react`):
   ```tsx
   import { ArrowRightIcon, SaveIcon } from "lucide-react";
   import { useState } from "react";
   import { Button } from "./button.tsx";
   ```
   and `Tones` becomes:
   ```tsx
   export function Tones() {
     return (
       <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
         <Button tone="accent" startIcon={<SaveIcon size="1em" aria-hidden />}>
           Save changes
         </Button>
         <Button tone="neutral" endIcon={<ArrowRightIcon size="1em" aria-hidden />}>
           Continue
         </Button>
         <Button tone="danger">Delete project</Button>
         <Button tone="danger" variant="soft">
           Remove
         </Button>
       </div>
     );
   }
   ```
   Leave the other five examples unchanged.
5. In `packages/mcp/src/guide.ts`, after `chartsSection`, add:
   ```ts
   export const iconsSection: GuideSection = {
     id: "icons",
     title: "Icons",
     blocks: [
       prose(
         "Components never bundle an icon set. Every prop that takes an icon (`startIcon`, `endIcon`, `icon`, and the children of `IconButton`) accepts any React node. The recommended set is lucide-react, an optional peer dependency: install it only if you use it.",
       ),
       code("sh", "pnpm add lucide-react"),
       code(
         "tsx",
         `import { Button } from "@jplimack/styles";
   import { ArrowRightIcon, SaveIcon } from "lucide-react";

   export function WithIcons() {
     return (
       <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
         <Button startIcon={<SaveIcon size="1em" aria-hidden />}>Save draft</Button>
         <Button variant="outline" endIcon={<ArrowRightIcon size="1em" aria-hidden />}>Continue</Button>
       </div>
     );
   }`,
       ),
       list(
         'Pass `size="1em"` so the icon follows the size of the slot it sits in.',
         "Add `aria-hidden`: the label next to the icon already names the action.",
         "An icon-only button still needs an `aria-label` on the `IconButton`.",
         "An icon that carries meaning with no text beside it needs its own `aria-label` instead of `aria-hidden`.",
       ),
     ],
   };
   ```
   The template literal's lines after the first start at column 0 (the indentation above is only the Markdown list's).
6. `packages/mcp/src/setup-guide.ts`: add `iconsSection` to the import list (sorted) and change the return line to (formatted as Biome formats it, since the one-line form passes 100 columns):
   ```ts
     return [
       "# Set up @jplimack/styles",
       ...rendered,
       renderSection(iconsSection),
       renderSection(rulesSection),
     ].join("\n\n");
   ```
   `apps/gallery/src/docs/project-page.tsx`: add `iconsSection` to the `@mcp-src/guide.ts` import (sorted) and render `<GuideSectionView section={iconsSection} />` on the line after `<GuideSectionView section={serverClientSection} />`.
7. Browser check: `make gallery`, then with the gallery's scheme switch set to light and then to dark:
   - http://localhost:5173/#/components/button, the "Tones" example: in both schemes the save icon sits before "Save changes" and the arrow after "Continue", each the height of the label's capital letters, vertically centred on the label, drawn in exactly the same colour as that button's label text in both schemes (the icon uses `currentColor`), and no icon is larger than the label (lucide's 24px default would be).
   - http://localhost:5173/#/docs/project: an "Icons" heading after the server/client section, then the prose, a `sh` code block and a `tsx` code block; in both schemes the code blocks use the same background and text colour as the other code blocks on the page.
8. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make gallery-build`, then the three that need an unsandboxed run: `make test-react18` (reinstalls dependencies), `make test-consumers` (AC5; fixture installs) and `make lint`. If an unsandboxed run is refused, report that gate as not run (for AC5: "AC5 not verified") and finish with the others.

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit aae85e8, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
