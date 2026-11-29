---
id: T-0311
title: Published component examples import only names the package exports
kind: bug
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0014
implements: []
depends_on: [T-0310]
awaits: []
lanes: []
touches: [tools/manifest.ts, packages/styles/src/components, packages/styles/src/manifest.test.tsx, packages/styles/manifest.generated.json, .claude/skills/new-component/references/contract.md]
reuses: [T-0310]
profile: ""
relates_to: [T-0314]
derived_from: "Found while grooming T-0014: 13 examples import internal icons, and the manifest publishes them as imports from @jplimack/styles"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
An agent that copies any component example from `styles_get_component` gets imports that resolve, because the generator refuses an example that uses a name its entry point does not export.

## Out of scope
- Missing `type` imports and imports used only by shared constants (for example the DataTable examples publish `DataTableColumn` and `Badge` usage without importing them) — T-0314, which also typechecks every published snippet.
- Changing which icons components render internally (`packages/styles/src/internal/icons.tsx` stays).

## Acceptance criteria
- AC1. Given an examples file that imports a name from a relative path which the entry point it would be published from (`pathOf.get(name) ?? "@jplimack/styles"`, whose source is `src/index.ts`, `src/charts/index.generated.ts` or `src/charts/financial/index.generated.ts`) does not export, when `bin/node-v26.13.1-*/bin/node tools/manifest.ts` runs, then it exits 1 with `error: <slug>.examples.tsx imports <Name>, which <entry specifier> does not export`. Positive control: with the current examples (before step 3 of the Build notes), the run exits 1 with exactly `error: app-shell.examples.tsx imports CalendarIcon, which @jplimack/styles does not export` (app-shell is the first slug, in sorted order, with such an import, and `CalendarIcon` is its first non-exported name in import order; `useMediaQuery` before it is exported through `hooks/index.ts`); after the conversion it exits 0.
- AC2. Given `make generate` after the conversion, then no `examples[].code` in `manifest.generated.json` contains `Icon` inside an import from `@jplimack/styles`, and every example that renders an icon imports it from `lucide-react`.
- AC3. Given the generated suite, when `make test` runs, then every converted example still renders on the server and client with zero axe violations, and for each of the 12 converted components other than CommandPalette (whose icons render only inside the closed palette's portal), its examples rendered on the client contain at least one `svg.lucide`, and every `svg.lucide` has `aria-hidden="true"` and `width="1em"`.

## Cases not decided here
- Hooks and helpers exported from the main entry but not listed as parts (for example `useMediaQuery` in the AppShell example) — allowed, because the check is against the entry point's real exports, not `meta.parts`.
- A lucide name in the Build notes table that the pinned version does not export — `make typecheck` fails on the import and the builder stops and reports it (Build notes 3); every internal icon in use has a row in the table.

## Tests to write first
Write the AC1 guard first and see it fail on the current examples.

- AC1 — run `bin/node-v26.13.1-*/bin/node tools/manifest.ts` after the guard (Build notes 2) and before converting any example — expect exit 1 and the exact line `error: app-shell.examples.tsx imports CalendarIcon, which @jplimack/styles does not export` on stderr; this is the reproduction (today it exits 0 and publishes the broken import). After Build notes 3, the same command exits 0.
- AC2 — "no example imports an internal icon from the package" — add to `packages/styles/src/manifest.test.tsx` (vitest project `styles`), inside `describe.each(manifest.components)`, an `it` asserting `expect(component.examples.filter((example) => /import \{[^}]*\b\w+Icon\b[^}]*\} from "@jplimack\/styles/.test(example.code)).map((example) => example.name)).toEqual([])` — fails today on the 13 components AppShell, BottomNav, CommandPalette, CTA, Fab, FeatureGrid, IconButton, Sidebar, Timeline, Toggle, ToggleGroup, Tree and VisuallyHidden (no library part name ends in `Icon`, so nothing else matches).
- AC3 — "icons in examples are decorative and follow the font size" — add to `manifest.test.tsx`, outside the per-component `describe.each`, `const LUCIDE_SLUGS = ["app-shell", "bottom-nav", "cta", "fab", "feature-grid", "icon-button", "sidebar", "timeline", "toggle", "toggle-group", "tree", "visually-hidden"];` and this test (it reuses the file's `exampleComponent` helper):
  ```tsx
  it.each(LUCIDE_SLUGS)("%s examples draw decorative 1em lucide icons", (slug) => {
    const component = manifest.components.find((candidate) => candidate.slug === slug);
    if (!component) throw new Error(`no component ${slug}`);
    const icons = component.examples.flatMap((example) => {
      const Example = exampleComponent(slug, example.name);
      return [...render(<Example />).container.querySelectorAll("svg.lucide")];
    });
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
      expect(icon.getAttribute("width")).toBe("1em");
    }
  });
  ```
  It — fails before the conversion because the internal icons carry no `lucide` class, so the count is 0; it also fails after a naive import swap that forgets `size="1em"` (lucide's default width is `24`).

## Provides
- Generator guard: `tools/manifest.ts` fails on an examples file that imports, by relative path, a name its entry point does not export (AC1). The guard lives inside `readExamples`, which T-0303 turns into `readExampleFile(file, label, pathOf)` for recipes, so the guard covers recipe files too.
- The exported-name sets per entry point, computed once in `tools/manifest.ts` as `const entryExports: Map<string, Set<string>>` keyed by import specifier (`@jplimack/styles`, `@jplimack/styles/charts`, `@jplimack/styles/charts/financial`).

## Relies on
- T-0310 — `lucide-react` as an exact-pinned devDependency of `@jplimack/styles`, and the icon rule `<NameIcon size="1em" aria-hidden />`.

## Contract
None for the package API. Example code in `manifest.generated.json` changes (internal icon imports become `lucide-react` imports); the manifest is data, and no export, prop, token, class or CSS variable changes.

## Measurement
- Size: none; examples are not in the build. `make pack-check` unchanged.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
The 13 example files themselves.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `tools/manifest.ts` (`program`, `readExamples`, `libraryImports`, `pathOf`), `packages/styles/src/index.ts`, `packages/styles/src/manifest.test.tsx`, and the 13 files found by `grep -l "internal/icons" packages/styles/src/components/*/*.examples.tsx`.
2. Guard. Add `SRC_DIR` to the `./lib.ts` import, then:
   ```ts
   /** Source of each public entry point, keyed by the specifier examples are published with. */
   const ENTRY_FILES: Record<string, string> = {
     [PACKAGE_NAME]: join(SRC_DIR, "index.ts"),
     [`${PACKAGE_NAME}/charts`]: join(SRC_DIR, "charts/index.generated.ts"),
     [`${PACKAGE_NAME}/charts/financial`]: join(SRC_DIR, "charts/financial/index.generated.ts"),
   };
   ```
   Pass `[...slugs.map((slug) => join(COMPONENTS_DIR, slug, `${slug}.tsx`)), ...Object.values(ENTRY_FILES)]` as the `ts.createProgram` root names. After `const checker = program.getTypeChecker();` add:
   ```ts
   /** Every name each entry point exports; `getExportsOfModule` follows `export *`. */
   const entryExports = new Map<string, Set<string>>();
   for (const [specifier, file] of Object.entries(ENTRY_FILES)) {
     const source = program.getSourceFile(file);
     const symbol = source && checker.getSymbolAtLocation(source);
     if (!symbol) fail(`cannot read ${file}`);
     entryExports.set(specifier, new Set(checker.getExportsOfModule(symbol).map((s) => s.name)));
   }
   ```
   In `readExamples`, right after the `for (const match of source.matchAll(IMPORT_PATTERN))` loop, check the whole file (not each snippet, so the first failure is deterministic):
   ```ts
   for (const name of libraryNames) {
     // The DataTable examples import `type DataTableColumn` inline.
     const bare = name.replace(/^type\s+/, "");
     const from = pathOf.get(bare) ?? PACKAGE_NAME;
     if (!entryExports.get(from)?.has(bare))
       fail(`${slug}.examples.tsx imports ${bare}, which ${from} does not export`);
   }
   ```
   Run `bin/node-v26.13.1-*/bin/node tools/manifest.ts` and confirm AC1's positive-control line before step 3.
3. Convert each example: replace the `../../internal/icons.tsx` import with an import from `"lucide-react"`, placed directly after the `from "react"` import line in the six files that have one (`app-shell`, `command-palette`, `sidebar`, `toggle`, `toggle-group`, `tree`) and as the first line in the other seven (Biome sorts bare specifiers before relative ones); rename usages per this table, and write every usage as `<XIcon size="1em" aria-hidden />` (keep any props already passed):
   | internal | lucide-react |
   |---|---|
   | ArrowRightIcon | ArrowRightIcon |
   | BellIcon | BellIcon |
   | BoldIcon | BoldIcon |
   | BoltIcon | ZapIcon |
   | BookmarkIcon | BookmarkIcon |
   | CalendarIcon | CalendarIcon |
   | ChartIcon | ChartLineIcon |
   | CheckIcon | CheckIcon |
   | CloseIcon | XIcon |
   | CopyIcon | CopyIcon |
   | EditIcon | PencilIcon |
   | FileIcon | FileIcon |
   | GlobeIcon | GlobeIcon |
   | InboxIcon | InboxIcon |
   | InfoIcon | InfoIcon |
   | ItalicIcon | ItalicIcon |
   | LayersIcon | LayersIcon |
   | MoonIcon | MoonIcon |
   | PlusIcon | PlusIcon |
   | SearchIcon | SearchIcon |
   | ShieldIcon | ShieldIcon |
   | SunIcon | SunIcon |
   | TrashIcon | Trash2Icon |
   | UnderlineIcon | UnderlineIcon |
   These 24 names are every internal icon the 13 files import (two of them, `command-palette` and `feature-grid`, use a multi-line `import {` block). If `make typecheck` reports that one of these lucide names is not exported by the pinned version, stop and report the name; do not pick a substitute.
   Do not use `import { X as Y }`: the generator's import parser splits on commas and would publish `X as Y` as a name.
4. `.claude/skills/new-component/references/contract.md` rule 15 tells component builders to import examples' icons from `internal/icons.tsx`. Change it to: "In `*.examples.tsx`, use lucide-react icons (`import { PlusIcon } from "lucide-react"`, written `<PlusIcon size="1em" aria-hidden />`). Inside a component's own code, use `internal/icons.tsx`; for a missing icon there, add it in the same style (24x24 viewBox, `currentColor`, `aria-hidden`)." The command sandbox denies writes under `.claude/skills`; make this edit with an approved unsandboxed write. If that write is refused, leave the file unchanged, finish the rest of the task, and report the exact replacement text for the owner to apply.
5. Browser check: `make gallery`, then with the gallery's scheme switch on light and then on dark open http://localhost:5173/#/components/<slug> for `app-shell`, `sidebar`, `icon-button`, `fab`, `bottom-nav`, `feature-grid`, `command-palette` (open the "Groups with icons and shortcuts" palette), `toggle-group`, `tree` and `timeline`. In each example, in both schemes, every icon is the same height as the text beside it (or fills the icon button's glyph area), vertically centred, drawn in the same colour as the adjacent text (`currentColor`), with no icon at lucide's 24px default size and no missing icon.
6. Gates: `make generate`, `make generate-check` (after staging), `make typecheck`, `make test`, `make test-react18`, `make gallery-build`, `make lint` (unsandboxed).
