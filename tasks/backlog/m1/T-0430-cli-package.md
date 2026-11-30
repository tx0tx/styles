---
id: T-0430
title: Create the @jplimack/styles-cli package with the jp-styles command
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/cli, Makefile, tools/pack-check.ts, vitest.config.ts, release-please-config.json, .release-please-manifest.json, pnpm-lock.yaml]
reuses: []
profile: ""
relates_to: [T-0300, T-0303]
derived_from: "E-006 and the imported plan item for a jp-styles CLI (theme build, a gallery in the app's own theme and brand), which left open whether it ships in @jplimack/styles-mcp or a new package. Decided: a new package (reasons in Contract)."
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app developer who installs `@jplimack/styles-cli` gets a `jp-styles` command that prints its help and version and to which commands register themselves.

## Out of scope
- The commands: `theme build` (T-0431), `gallery` (T-0435).
- The MCP server's own bin `jp-styles-mcp` (unchanged), page recipes (T-0303 to T-0309), HTTP transport (T-0300 to T-0302), the brand asset pipeline (T-0420 to T-0427), visual regression (T-0200 to T-0202): each owned by the tasks named.

## Acceptance criteria
- AC1. Given `const commands = { "theme build": { usage: "theme build <theme.ts>", summary: "Write a theme", run: async () => 0 } }` and `run(["--help"], io, "0.2.0", commands)` or `run([], io, "0.2.0", commands)` from `packages/cli/src/cli.ts`, when it runs, then it returns `0` and `io.stdout` receives exactly these lines, in order: `Usage: jp-styles <command> [options]`, `""`, `Commands:`, `  theme build <theme.ts>       Write a theme` (usage padded to 28), `""`, `Options:`, `  -h, --help                   Show this help`, `  -v, --version                Print the version`.
- AC2. Given `run(["--version"], io, "0.2.0")` (or `-v`), when it runs, then it returns `0` and stdout receives exactly `["0.2.0"]`.
- AC3. Given `run(["frobnicate"], io, "0.2.0")`, or `run(["constructor"], io, "0.2.0")` (an `Object.prototype` key), when it runs, then it returns `2`, `io.stderr` receives `jp-styles: unknown command "<name>"` and then the usage lines, and `io.stdout` receives nothing. Positive control: AC1's call, with the same `io` helper, writes to `io.stdout`.
- AC4. Given `commands = { theme: commandA, "theme build": commandB }`, when `run(["theme", "build", "x.ts"], io, "0.2.0", commands)` runs, then `commandB.run` receives `(["x.ts"], io)`, `commandA.run` is not called, and `run` returns what `commandB.run` returned (`0`). Positive control: `run(["theme", "x.ts"], io, "0.2.0", commands)` calls `commandA.run` with `["x.ts"]`.
- AC5. Given `make pack-check`, when it runs, then it packs `dist/jplimack-styles-cli-0.2.0.tgz`, publint passes on it, `tools/pack-check.ts` reports no problem for `@jplimack/styles-cli` (its `bin` target `dist/bin.js` exists), and `bin/node-v26.13.1-*/bin/node packages/cli/dist/bin.js --version` prints `0.2.0`.

## Cases not decided here
- `--help` after a command name (`jp-styles theme build --help`): each command handles it (T-0431, T-0435 state it).
- Unknown options before a command (`jp-styles --verbose`): treated as an unknown command (AC3 path), message `jp-styles: unknown command "--verbose"`.

## Tests to write first
All in `packages/cli/src/cli.test.ts` (new vitest project `cli`), with a helper `function collect() { const stdout: string[] = []; const stderr: string[] = []; return { stdout, stderr, io: { stdout: (line: string) => { stdout.push(line); }, stderr: (line: string) => { stderr.push(line); } } }; }` and the `USAGE` array of AC1's eight lines written out. Each fails before because `./cli.ts` does not exist.
- AC1 — "prints usage" — `it.each([[["--help"]], [[]]])`; asserts `run` resolves to `0` and `stdout` equals `USAGE`.
- AC2 — "prints the version" — `it.each([["--version"], ["-v"]])`; asserts `run([flag], io, "0.2.0")` resolves to `0` and `stdout` equals `["0.2.0"]`.
- AC3 — "rejects an unknown command" — `it.each(["frobnicate", "constructor"])` with the AC1 `commands`; asserts the result `2`, `stderr[0]` equals `` `jp-styles: unknown command "${name}"` ``, `stderr.slice(1)` equals `USAGE`, and `stdout` equals `[]`.
- AC4 — "matches two-word commands first" — `commandA` and `commandB` are `Command`s whose `run` is `vi.fn(async () => 0)`; asserts `commandB.run` toHaveBeenCalledWith `["x.ts"]` and the `io`, `commandA.run` not called, result `0`; then the positive-control call and `commandA.run` toHaveBeenCalledWith `["x.ts"]`.
- AC5 — command check recorded in the report: `make pack-check` exits 0 and prints no `error:` line naming `@jplimack/styles-cli`, `ls dist/jplimack-styles-cli-0.2.0.tgz` succeeds, and `bin/node-v26.13.1-*/bin/node packages/cli/dist/bin.js --version` prints `0.2.0` — fails before: the package does not exist.

## Provides
- Workspace package `packages/cli`, name `@jplimack/styles-cli`, version equal to `packages/styles/package.json`'s `version` when the task is built (`0.2.0` today; read it with `jq -r .version packages/styles/package.json`, and use that value wherever this task says `0.2.0`) (linked with `styles` and `styles-mcp` by release-please), `bin: { "jp-styles": "./dist/bin.js" }`, dependency `@jplimack/styles: workspace:*`, published to GitHub Packages like the others.
- `packages/cli/src/cli.ts`:
  - `export interface CliIo { stdout: (line: string) => void; stderr: (line: string) => void }`
  - `export interface Command { usage: string; summary: string; run: (args: string[], io: CliIo) => Promise<number> }`
  - `export const EXIT_OK = 0; export const EXIT_FAILURE = 1; export const EXIT_USAGE = 2;`
  - `export const COMMANDS: Record<string, Command>` — the registry; each command task adds one entry keyed by its words (`"theme build"`, `"gallery"`).
  - `export async function run(argv: string[], io: CliIo, version: string, commands: Record<string, Command> = COMMANDS): Promise<number>`
- `packages/cli/src/bin.ts` (shebang entry; reads the version from `../package.json` with `createRequire`).
- Makefile variable `CLI := @jplimack/styles-cli`, included in `build`, `pack`, `pack-check` (publint), `release-dry-run` and `publish`.
- Vitest project `cli` (environment `node`, include `packages/cli/src/**/*.test.ts`, alias `@jplimack/styles/create-theme` → library source) in the root vitest config.

## Relies on
None.

## Contract
New published package `@jplimack/styles-cli` with bin `jp-styles`. Decided here, not in `@jplimack/styles-mcp`: the MCP package is started by agents through their MCP config on every session, so it must stay small and fast to install, while the gallery command (T-0435) needs Vite and the whole library source; the two also have different users (agents vs developers). No new dependency in this task (only the workspace library). Release: linked versions keep all three packages on one version. Consistent with ADR-0003: the library stays one package; tool packages ship beside it with a linked version, as the MCP server already does.

## Measurement
- Benchmark: `jp-styles --help` under 200 ms cold (provisional: no evidence yet), measured after `make build` with `time bin/node-v26.13.1-*/bin/node packages/cli/dist/bin.js --help` (the `real` figure, first run after the build); record it in the evidence.
- Eval gate: None: not applicable.

## Telemetry
None: a CLI for local use emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Preflight 2026-11-29: the Build notes 4 `run` and Build notes 5 `bin.ts` were typechecked against `tsconfig.base.json` (tsc 7.0.2) in an ESM scratch package, and `run(["--help"], …)` with the AC1 `commands` printed exactly the eight AC1 lines; `run(["constructor"], …)` returned `2`. Exemplar: `packages/mcp` (package layout, `packages/mcp/src/bin.ts` as the pattern, tsconfigs, release wiring); this is the first CLI, and T-0431 and T-0435 follow its `Command` shape.

## Build notes
1. Copy the shape of `packages/mcp`: `package.json`, `tsconfig.json`, `tsconfig.build.json`, `src/bin.ts`. Read `Makefile` (`STYLES`, `MCP`, `build`, `pack`, `pack-check`, `release-dry-run`, `publish`), `tools/pack-check.ts` (`PACKAGES`), `vitest.config.ts` (the `mcp` project with its alias), `release-please-config.json`, `.release-please-manifest.json`.
2. `packages/cli/package.json`: as `packages/mcp/package.json` (including `"type": "module"`, `license`, `publishConfig`) with `name: "@jplimack/styles-cli"`, `version` = the library's current version (Provides), `description: "jp-styles: build a theme stylesheet and preview the @jplimack/styles gallery in your own theme and brand."`, `repository.directory: "packages/cli"`, `bin: { "jp-styles": "./dist/bin.js" }`, `exports: { "./package.json": "./package.json" }`, `files: ["dist"]`, `dependencies: { "@jplimack/styles": "workspace:*" }`, same `scripts` (`build`: `rm -rf dist && tsc -p tsconfig.build.json`, `typecheck`: `tsc --noEmit`).
3. `tsconfig.json`: copy mcp's, keeping only the `@jplimack/styles` and `@jplimack/styles/create-theme` paths. `tsconfig.build.json`: copy mcp's.
4. `src/cli.ts`: `export const COMMANDS: Record<string, Command> = {};` (T-0431 and T-0435 add entries). Module-private `function usageLines(commands: Record<string, Command>): string[]` returning `["Usage: jp-styles <command> [options]", "", "Commands:", ...Object.values(commands).map((command) => `  ${command.usage.padEnd(USAGE_COLUMN)} ${command.summary}`), "", "Options:", `  ${"-h, --help".padEnd(USAGE_COLUMN)} Show this help`, `  ${"-v, --version".padEnd(USAGE_COLUMN)} Print the version`]` with `const USAGE_COLUMN = 28;`. `run`:
   ```ts
   const [first] = argv;
   if (first === undefined || first === "-h" || first === "--help") {
     for (const line of usageLines(commands)) io.stdout(line);
     return EXIT_OK;
   }
   if (first === "-v" || first === "--version") {
     io.stdout(version);
     return EXIT_OK;
   }
   const two = argv.slice(0, 2).join(" ");
   if (argv.length >= 2 && Object.hasOwn(commands, two)) return commands[two]?.run(argv.slice(2), io) ?? EXIT_USAGE;
   if (Object.hasOwn(commands, first)) return commands[first]?.run(argv.slice(1), io) ?? EXIT_USAGE;
   io.stderr(`jp-styles: unknown command "${first}"`);
   for (const line of usageLines(commands)) io.stderr(line);
   return EXIT_USAGE;
   ```
   `Object.hasOwn` keeps `constructor`, `toString` and other prototype keys from matching (AC3).
5. `src/bin.ts`: `#!/usr/bin/env node`, `const { version } = createRequire(import.meta.url)("../package.json") as { version: string };`, `process.exitCode = await run(process.argv.slice(2), { stdout: (line) => process.stdout.write(`${line}\n`), stderr: (line) => process.stderr.write(`${line}\n`) }, version);`.
6. Makefile: add `CLI := @jplimack/styles-cli` after `MCP :=`; `build:` add `$(call pnpm-run,$(CLI),build)`; `pack:` add `cd packages/cli && $(PNPM) pack --pack-destination "$(CURDIR)/dist"`; `pack-check:` add `$(PNPM) exec publint dist/jplimack-styles-cli-*.tgz` (no attw: the package has no JS exports); `release-dry-run:` and `publish:` add `--filter "$(CLI)"`.
7. `tools/pack-check.ts`: `PACKAGES = ["packages/styles", "packages/mcp", "packages/cli"]`.
8. `vitest.config.ts`: add a project `{ resolve: { alias: { "@jplimack/styles/create-theme": join(import.meta.dirname, "packages/styles/src/theme/create-theme.ts") } }, test: { name: "cli", environment: "node", include: ["packages/cli/src/**/*.test.ts"] } }`.
9. `release-please-config.json`: add `"packages/cli": { "release-type": "node", "component": "styles-cli", "changelog-path": "CHANGELOG.md" }` and `"styles-cli"` to the linked-versions `components`. `.release-please-manifest.json`: add `"packages/cli": "<the library's current version>"`. This registers a new package at the existing linked version; it bumps nothing.
10. `make install` (unsandboxed: links the new workspace package and updates `pnpm-lock.yaml`).
11. Gates: `make typecheck`, `make test`, `make build`, `make pack-check`, then `make lint` (unsandboxed). If the unsandboxed `make install` in step 10 is refused, stop there and report that the package could not be linked (nothing else can be verified without it). If only the unsandboxed `make lint` is refused, report lint as not run and finish with the other gates.
12. Pitfall: the `dist/jplimack-styles-mcp-*.tgz` publint glob already exists; the CLI's tarball name `jplimack-styles-cli-*` does not collide with `jplimack-styles-[0-9]*`.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit aae85e8, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
