---
id: T-0431
title: Build a theme stylesheet with jp-styles theme build
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: [T-0430]
awaits: []
lanes: []
touches: [packages/cli/src/command.ts, packages/cli/src/theme-build.ts, packages/cli/src/theme-build.test.ts, packages/cli/src/cli.ts, packages/cli/src/cli.test.ts, packages/cli/src/fixtures, packages/cli/tsconfig.build.json]
reuses: [T-0430]
profile: ""
relates_to: []
derived_from: "E-006 and the imported plan item for a jp-styles CLI: '`theme build theme.ts` → theme.css'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0430]
---

## Outcome
An app developer can turn a `theme.ts` that calls `createTheme()` (or exports its options) into a `theme.css` file, and is stopped when the theme fails WCAG AA.

## Out of scope
- Watching the file: not planned.
- Fonts named by the theme: the developer installs and imports them (`themePresets[...].fontPackages` lists them).
- Showing the theme in the gallery: T-0435.

## Acceptance criteria
Paths `fixtures/<name>` below are `join(import.meta.dirname, "fixtures", "<name>")` inside `packages/cli/src/`; their exact contents are in Fixtures.
- AC1. Given `fixtures/theme-options.ts` (default export: `ThemeOptions`), when `buildTheme(file, { out: join(tmp, "nested", "theme.css") })` runs, then that file is created (with its missing `nested` directory) and contains exactly `createTheme({ name: "acme", hues: { accent: { hue: 30 } } }).css`, and the result is `{ outFile: <out>, className: "jp-theme-acme", contrastIssues: [] }`; given `fixtures/theme-object.ts` (named export `theme`: a `Theme`), the written file is byte-identical.
- AC2. Given a copy of `theme-options.ts` in an empty temp directory and no `--out`, when `run(["theme", "build", copy], io, "0.2.0")` runs, then it writes `<tmp>/theme-options.css`, stdout is exactly `` [`wrote ${relative(process.cwd(), join(tmp, "theme-options.css"))} (jp-theme-acme)`] `` and it returns `0`.
- AC3. Given `fixtures/theme-low-contrast.ts`, when `run(["theme", "build", file, "--out", out], io, "0.2.0")` runs, then it returns `1`, `out` does not exist, and stderr is one line `contrast: <scheme> <foreground> on <background> is <ratio to 2 decimals>:1, needs <required>:1` per issue of `createTheme(lowContrastOptions).contrastIssues`, in that order (at least one). Positive control: with `--allow-contrast-issues` added, the same input writes `out`, prints the same stderr lines, and returns `0`.
- AC4. Given `fixtures/theme-empty.ts`, or a path that does not exist (`missing.ts`), when the command runs, then it returns `1` and stderr is exactly `jp-styles: <path> exports no theme: export default createTheme(options) or the options object` or `jp-styles: cannot read <path>` (`<path>` is the argument as given); given no file argument, two file arguments, or an unknown option (`--frobnicate`), it returns `2` and stderr is the command's usage lines.
- AC5. Given `jp-styles --help`, when it runs, then stdout includes the line `  theme build <theme.ts>       Write a theme stylesheet from a createTheme() module` (usage padded to 28); and `run(["theme", "build", "--help"], io, "0.2.0")` returns `0` with the command's usage lines on stdout, the first being `Usage: jp-styles theme build <theme.ts> [--out <file>] [--allow-contrast-issues]`.

## Cases not decided here
- An export that is neither a `Theme` (has string `css` and `className`) nor options (has string `name`): treated as "exports no theme" (AC4 message), decided here.
- `default` and `theme` both exported: `default` wins, decided here.
- Theme modules with JSX or non-erasable TypeScript, or options that `createTheme` rejects (a bad `name`): the error is printed as `jp-styles: cannot load <path>: <message>` (load) or `jp-styles: <message>` (createTheme), exit 1; decided here, not separately tested.

## Tests to write first
Each test in `packages/cli/src/theme-build.test.ts` (vitest `cli`) fails before because `./theme-build.ts` does not exist; AC5's fails because `COMMANDS` has no `"theme build"` entry. Use the same `collect()` io helper as `cli.test.ts`, and temp dirs from `mkdtempSync(join(tmpdir(), "jp-theme-"))` removed in `afterEach`.
- AC1 — "writes the stylesheet for an options module and a theme module" — asserts `readFileSync(out, "utf8")` equals `createTheme({ name: "acme", hues: { accent: { hue: 30 } } }).css`, the result deep-equals `{ outFile: out, className: "jp-theme-acme", contrastIssues: [] }`, and the `theme-object.ts` output equals the first file's text.
- AC2 — "writes beside the input by default" — `copyFileSync` the fixture into the temp dir; asserts the result `0`, `existsSync(join(tmp, "theme-options.css"))` is `true`, and `stdout` equals the one expected line.
- AC3 — "refuses a theme that fails contrast unless allowed" — `expected = createTheme({ name: "low", tokens: { "color-fg": "#eeeeee" } }).contrastIssues.map((issue) => `contrast: ${issue.scheme} ${issue.foreground} on ${issue.background} is ${issue.ratio.toFixed(2)}:1, needs ${issue.required}:1`)`; asserts `expected.length` is greater than `0`, the result `1`, `existsSync(out)` `false`, `stderr` equals `expected`; then with `--allow-contrast-issues`, the result `0`, `existsSync(out)` `true`, `stderr` equals `expected`.
- AC4 — "explains unusable input" — asserts the two exact stderr lines with result `1` for `theme-empty.ts` and `join(tmp, "missing.ts")`; and for `[]`, `[a, b]` and `[file, "--frobnicate"]` the result `2` with `stderr[0]` equal to `"Usage: jp-styles theme build <theme.ts> [--out <file>] [--allow-contrast-issues]"`.
- AC5 — "lists theme build in the help" — `packages/cli/src/cli.test.ts` — asserts `run(["--help"], io, "0.2.0")` stdout contains `` `  ${"theme build <theme.ts>".padEnd(28)} Write a theme stylesheet from a createTheme() module` `` (in `theme-build.test.ts`: the `--help` half, `stdout[0]` equals the usage line above and the result `0`).

## Provides
- `packages/cli/src/theme-build.ts`:
  - `export interface BuildThemeOptions { out?: string | undefined; allowContrastIssues?: boolean | undefined }` (`| undefined` so `parseArgs` values pass straight through under `exactOptionalPropertyTypes`)
  - `export interface BuildThemeResult { outFile: string | undefined; className: string; contrastIssues: ContrastIssue[] }`
  - `export async function buildTheme(input: string, options?: BuildThemeOptions): Promise<BuildThemeResult>` — throws `Error("cannot read <input>")`, `Error("<input> exports no theme: export default createTheme(options) or the options object")` or `Error("cannot load <input>: <message>")`; never writes when issues exist and `allowContrastIssues` is not set, returning `outFile: undefined` (AC3).
  - `export const themeBuildCommand: Command` registered as `COMMANDS["theme build"]`.
- `packages/cli/src/command.ts` (new; Build notes 6): `export interface CliIo { stdout: (line: string) => void; stderr: (line: string) => void }`, `export interface Command { usage: string; summary: string; run: (args: string[], io: CliIo) => Promise<number> }`, `export const EXIT_OK = 0`, `export const EXIT_FAILURE = 1`, `export const EXIT_USAGE = 2`, moved unchanged from `cli.ts`, which re-exports all five, so every name T-0430 provides from `cli.ts` still resolves there. Command modules (this one, T-0435's `gallery.ts`) import them from `./command.ts`, never from `./cli.ts`.

## Relies on
- T-0430 — `Command { usage: string; summary: string; run: (args: string[], io: CliIo) => Promise<number> }`, `CliIo`, `COMMANDS`, `EXIT_OK`, `EXIT_FAILURE`, `EXIT_USAGE`, `run(argv: string[], io: CliIo, version: string, commands?: Record<string, Command>): Promise<number>`, and the `cli` vitest project with the `@jplimack/styles/create-theme` alias.

## Contract
New CLI command `jp-styles theme build <theme.ts> [--out <file>] [--allow-contrast-issues]`. Exit codes 0 / 1 / 2 as in T-0430.

## Measurement
- Benchmark: None: one file per run.
- Eval gate: None: not applicable.

## Telemetry
None: a CLI for local use emits none.

## Fixtures
New in `packages/cli/src/fixtures/` (the criteria's `fixtures/…` paths are relative to `packages/cli/src/`; tests build them with `join(import.meta.dirname, "fixtures", name)`), exact contents:
- `theme-options.ts`: `import type { ThemeOptions } from "@jplimack/styles/create-theme";` then `export default { name: "acme", hues: { accent: { hue: 30 } } } satisfies ThemeOptions;`
- `theme-object.ts`: `import { createTheme } from "@jplimack/styles/create-theme";` then `export const theme = createTheme({ name: "acme", hues: { accent: { hue: 30 } } });` (the same options, so AC1's two files are byte-identical).
- `theme-low-contrast.ts` (`lowContrastOptions` in AC3): `import type { ThemeOptions } from "@jplimack/styles/create-theme";` then `export default { name: "low", tokens: { "color-fg": "#eeeeee" } } satisfies ThemeOptions;`
- `theme-empty.ts`: `export const nothing = 1;`
`packages/cli/tsconfig.build.json` `exclude` becomes `["src/**/*.test.ts", "src/fixtures"]` so they do not ship.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: T-0430 (`Command` shape and `cli.test.ts`); this is the first command. Verified 2026-11-29 in a scratch vitest 5.1.2 project with the same `@jplimack/styles/create-theme` alias: a fixture loaded through `import(pathToFileURL(file).href)` resolves the alias, so the Build notes 2 load works under the `cli` project; native Node 26.13.1 loads `theme-options.ts` (`import type` plus `satisfies`) without a build. `createTheme({ name: "acme", hues: { accent: { hue: 30 } } })` has class `jp-theme-acme`, no contrast issues and CSS starting `.jp-theme-acme,`; the low-contrast options give 5 issues. Executor stays sonnet for the module move in Build notes 6.

## Build notes
1. Read `packages/cli/src/cli.ts` (T-0430), `packages/styles/src/theme/create-theme.ts` (`ThemeOptions`, `Theme`, `ContrastIssue { scheme; foreground; background; ratio; required }`, `createTheme`), `packages/mcp/src/server.ts` lines 224-335 (how `styles_create_theme` reports contrast).
2. `buildTheme`: `const file = resolve(input); if (!existsSync(file)) throw new Error(`cannot read ${input}`);` then `let module: Record<string, unknown>; try { module = (await import(pathToFileURL(file).href)) as Record<string, unknown>; } catch (error) { throw new Error(`cannot load ${input}: ${(error as Error).message}`); }` and `const value = module.default ?? module.theme;`.
3. Classify: a `Theme` when `typeof value === "object" && value !== null && typeof (value as Theme).css === "string" && typeof (value as Theme).className === "string"`; options when `typeof value === "object" && value !== null && typeof (value as ThemeOptions).name === "string"` (then `createTheme(value as ThemeOptions)`, imported from `@jplimack/styles/create-theme`); otherwise throw the "exports no theme" error.
4. Out path: `const outFile = options?.out ?? join(dirname(input), `${basename(input, extname(input))}.css`);`. When `theme.contrastIssues.length > 0 && !options?.allowContrastIssues`, return `{ outFile: undefined, className: theme.className, contrastIssues: theme.contrastIssues }` without writing. Otherwise `mkdirSync(dirname(outFile), { recursive: true }); writeFileSync(outFile, theme.css);` and return `{ outFile, className: theme.className, contrastIssues: theme.contrastIssues }`.
5. `themeBuildCommand`: `usage: "theme build <theme.ts>"`, `summary: "Write a theme stylesheet from a createTheme() module"`. Its `run(args, io)`:
   - A module-private `function parseThemeArgs(args: string[]) { try { return parseArgs({ args, allowPositionals: true, strict: true, options: { out: { type: "string", short: "o" }, "allow-contrast-issues": { type: "boolean" }, help: { type: "boolean", short: "h" } } }); } catch { return undefined; } }` (return type inferred; no `let` without a type, which Biome's `noImplicitAnyLet` rejects). In `run`: `const parsed = parseThemeArgs(args);` and when it is `undefined`, print the usage lines to stderr and return `EXIT_USAGE`; then `const { values, positionals } = parsed;` (checked with tsc 7.0.2: `values.out` is `string | undefined`, `values["allow-contrast-issues"]` is `boolean | undefined`).
   - Usage lines (module-private constant `USAGE`): `["Usage: jp-styles theme build <theme.ts> [--out <file>] [--allow-contrast-issues]", "", "The module must export default a createTheme() result or its options (erasable TypeScript only).", "  -o, --out <file>             Where to write the CSS (default: beside the module)", "  --allow-contrast-issues      Write even when a colour pair fails WCAG AA", "  -h, --help                   Show this help"]`.
   - `--help`: usage to stdout, return `EXIT_OK`.
   - `const [input] = positionals;` then, when `positionals.length !== 1 || input === undefined`, usage to stderr and return `EXIT_USAGE` (`input` is `string | undefined` under `noUncheckedIndexedAccess`, and the `undefined` test narrows it). Declare `let result: BuildThemeResult;` and assign `result = await buildTheme(input, { out: values.out, allowContrastIssues: values["allow-contrast-issues"] })` in `try`; on error print `` `jp-styles: ${(error as Error).message}` `` to stderr, return `EXIT_FAILURE`.
   - Print every `result.contrastIssues` line to stderr: `` `contrast: ${issue.scheme} ${issue.foreground} on ${issue.background} is ${issue.ratio.toFixed(2)}:1, needs ${issue.required}:1` `` (`required` printed as the number, e.g. `4.5`). If `result.outFile` is `undefined`, return `EXIT_FAILURE`; else print `` `wrote ${relative(process.cwd(), result.outFile)} (${result.className})` `` to stdout and return `EXIT_OK`.
6. Move `CliIo`, `Command`, `EXIT_OK`, `EXIT_FAILURE` and `EXIT_USAGE` out of `cli.ts`, unchanged, into a new `packages/cli/src/command.ts`. In `cli.ts` add `import { type Command, EXIT_OK, EXIT_USAGE } from "./command.ts";`, `import { themeBuildCommand } from "./theme-build.ts";` and `export { type CliIo, type Command, EXIT_FAILURE, EXIT_OK, EXIT_USAGE } from "./command.ts";`, and make `COMMANDS` `{ "theme build": themeBuildCommand }`. `theme-build.ts` imports `type CliIo`, `type Command` and the `EXIT_*` constants from `./command.ts`, never from `./cli.ts`. Reason: a `cli.ts` <-> `theme-build.ts` value cycle breaks whenever `theme-build.ts` is loaded first: under native Node `cli.ts` throws `Cannot access 'themeBuildCommand' before initialization`, and under vitest `COMMANDS["theme build"]` is silently `undefined` (both reproduced 2026-11-29 with Node 26.13.1 and vitest 5.1.2). This split was typechecked with tsc 7.0.2 against `tsconfig.base.json`.
7. Fixtures and `tsconfig.build.json` exclude as in Fixtures. The fixtures typecheck through `packages/cli/tsconfig.json`'s `@jplimack/styles/create-theme` path (T-0430).
8. Gates: `make typecheck`, `make test`, `make build`, `make pack-check`, and `tar -tzf dist/jplimack-styles-cli-*.tgz | grep -c fixtures` prints `0`, `make lint` (unsandboxed).
9. Manual check: `make build && bin/node-v26.13.1-*/bin/node packages/cli/dist/bin.js theme build packages/cli/src/fixtures/theme-options.ts --out "$TMPDIR/acme.css" && head -1 "$TMPDIR/acme.css"` prints `.jp-theme-acme,`.

## Evidence
- Built by a Sonnet builder from this specification, merged after an independent Opus review of the wave-2 diff, commit 0562cc9, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2226 passed. `make test-react18`: 2226 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: stdio and http, 10 tools. `make generate-check`: pass.
