---
id: T-0434
title: Ship the gallery's sources inside @jplimack/styles-cli
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0118
implements: []
depends_on: [T-0300, T-0353, T-0421, T-0430, T-0433]
awaits: []
lanes: []
touches: [tools/cli-gallery.ts, tools/cli-gallery-files.ts, tools/cli-gallery-files.test.ts, packages/cli/package.json, apps/gallery/vite-plugin-manifest.ts, apps/gallery/src/vite-plugin-manifest.test.ts, pnpm-lock.yaml]
reuses: [T-0430]
profile: ""
relates_to: [T-0302, T-0435]
derived_from: "tasks/backlog/m0/T-0118-jp-styles-cli-theme-build-gallery-with-a.md — the gallery reads library source (examples, internals, MCP docs data) that the published @jplimack/styles does not contain, so the CLI must carry those sources to run it for a consumer"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0300, T-0353, T-0421, T-0430, T-0433]
---

## Outcome
The packed `@jplimack/styles-cli` contains a runnable copy of the gallery and the library sources it reads, with every package they import declared as a dependency.

## Out of scope
- Starting the gallery from the CLI: T-0435.
- Making the gallery run against the published library build instead of source: not planned (the gallery globs `*.examples.tsx` and imports library internals that `dist` does not contain).
- Shrinking the bundle: not planned until measured.

## Acceptance criteria
- AC1. Given the repository, when `galleryFiles(ROOT)` from `tools/cli-gallery-files.ts` runs, then it returns `{ from, to }` pairs, sorted by `to`, with `to === relative(ROOT, from)`, for exactly: `tsconfig.base.json`; `apps/gallery/index.html`, `apps/gallery/tsconfig.json`, `apps/gallery/vite.config.ts`, `apps/gallery/vite-plugin-manifest.ts`, `apps/gallery/vite-plugin-brand.ts`, `apps/gallery/vite-plugin-theme.ts`; every file under `apps/gallery/src/`; `packages/styles/tsconfig.json`, `packages/styles/manifest.generated.json` and every file under `packages/styles/src/`; `packages/mcp/tsconfig.json` and `packages/mcp/src/guide.ts`, `packages/mcp/src/tool-docs.ts`, `packages/mcp/src/setup-guide.ts`, `packages/mcp/src/http-constants.ts` (the HTTP constants that `guide.ts`'s streamable HTTP section imports) — minus any file matching `/\.test\.tsx?$/`, `packages/styles/src/test-env.d.ts` and `apps/gallery/src/test-env.d.ts` (it holds `import "@testing-library/jest-dom/vitest";`, which `missingDependencies` would otherwise report), and anything under `apps/gallery/test-fixtures/`. (The tsconfig files keep Vite's per-file tsconfig lookup inside the copy instead of climbing into the consumer's project.)
- AC2. Given source texts importing `react-dom/client`, `@base-ui/react/merge-props`, `node:fs`, `virtual:jp-manifest`, `@styles-src/theme/color.ts`, `@mcp-src/guide.ts` and `./local.ts`, a template string containing `import "tailwindcss";`, and `import type { Plugin } from "rollup";`, when `missingDependencies(sources, { "react-dom": "19.3.1", "@base-ui/react": "1.9.0" })` runs, then it returns `[]`; with `react-dom` removed from the dependencies it returns `["react-dom"]`.
- AC3. Given `copyGallery(ROOT, outDir, dependencies)` with `dependencies = {}`, when it runs, then it throws `Error("cli-gallery: add to packages/cli/package.json dependencies: <names>")` with every missing package name, sorted and comma-separated, and `outDir` stays empty. Positive control: with `packages/cli/package.json`'s real `dependencies` it writes `<outDir>/apps/gallery/index.html` and `<outDir>/packages/styles/src/components/button/button.tsx`.
- AC4. Given `manifestPlugin(root)` where `root/tools/manifest.ts` does not exist, when `configureServer` is called with a stub server, then it registers no watcher listener. Positive control: with the real repo root it registers `add`, `change` and `unlink` listeners on the same stub.
- AC5. Given `make build` and then `make pack-check`, when they run, then `packages/cli/dist/gallery/apps/gallery/index.html` exists, the CLI tarball contains `package/dist/gallery/packages/styles/src/components/button/button.tsx` and no `.test.ts`/`.test.tsx` file, and publint passes.

## Cases not decided here
- Type-only imports (`import type { X } from "pkg"`, `export type { X } from "pkg"`): ignored by `missingDependencies` (they vanish at runtime), decided here; inline `import { type X, y }` counts as a runtime import.
- A package imported only by a file the gallery never loads: still required (the scan is per file, not per graph), decided here for simplicity.
- Gallery source that later starts importing another `packages/mcp/src` file (beyond `http-constants.ts`, listed in AC1 for T-0302): not copied until `galleryFiles` lists it; the AC5 install check of T-0435 is where that would show, decided here (no automatic discovery).

## Tests to write first
- AC1 — "lists the gallery and library sources without tests" — `tools/cli-gallery-files.test.ts` (vitest `tools`) — calls `galleryFiles(ROOT)`; asserts the `to` list contains `tsconfig.base.json`, `apps/gallery/index.html`, `apps/gallery/tsconfig.json`, `apps/gallery/vite-plugin-theme.ts`, `packages/styles/src/components/button/button.tsx`, `packages/styles/manifest.generated.json`, `packages/mcp/src/guide.ts` and `packages/mcp/src/http-constants.ts`; that every `to` equals `relative(ROOT, from)`; that the list equals itself sorted; and that no `to` matches `/\.test\.tsx?$/`, equals `packages/styles/src/test-env.d.ts` or `apps/gallery/src/test-env.d.ts`, starts with `apps/gallery/test-fixtures/` or starts with `packages/mcp/src/server` — fails before: `./cli-gallery-files.ts` does not exist.
- AC2 — "names packages the sources import but the CLI does not declare" — same file — the AC2 source strings inline; asserts `[]` with both dependencies and `["react-dom"]` without `react-dom` — fails before: the module does not exist.
- AC3 — "refuses to copy when a dependency is missing" — same file — `outDir = mkdtempSync(join(tmpdir(), "jp-cli-gallery-"))`; asserts `() => copyGallery(ROOT, outDir, {})` throws an error whose message starts with `"cli-gallery: add to packages/cli/package.json dependencies: "` and contains `react-dom`, and `readdirSync(outDir)` equals `[]`; positive control: `copyGallery(ROOT, outDir, cliDependencies)` (read from `packages/cli/package.json`) makes `existsSync` true for the two files — fails before: the module does not exist.
- AC4 — "skips regeneration outside the repository" — `apps/gallery/src/vite-plugin-manifest.test.ts` (vitest `docs`) — `const stub = { watcher: { add: vi.fn(), on: vi.fn() } };` calls `(manifestPlugin(mkdtempSync(join(tmpdir(), "jp-root-"))).configureServer as (server: unknown) => void)(stub)` and asserts `stub.watcher.on` was called `0` times; positive control: the same call with `join(import.meta.dirname, "../../..")` makes `stub.watcher.on` toHaveBeenCalledWith `"add"`, `"change"` and `"unlink"` (each with `expect.any(Function)`) — fails before: the plugin always registers listeners, so the first assertion fails.
- AC5 — command check recorded in the report: `make build && ls packages/cli/dist/gallery/apps/gallery/index.html`, `make pack-check`, `tar -tzf dist/jplimack-styles-cli-*.tgz | grep -c 'package/dist/gallery/packages/styles/src/components/button/button.tsx'` prints `1`, and `tar -tzf dist/jplimack-styles-cli-*.tgz | grep -cE '\.test\.tsx?$'` prints `0` — fails before: the build script does not copy the gallery.

## Provides
- `tools/cli-gallery-files.ts`: `export function galleryFiles(root: string): Array<{ from: string; to: string }>` and `export function missingDependencies(sources: readonly string[], dependencies: Record<string, string>): string[]` (sorted, unique).
- `tools/cli-gallery-files.ts` also: `export function copyGallery(root: string, outDir: string, dependencies: Record<string, string>): void` — checks every copied `.ts`/`.tsx` source with `missingDependencies` first and throws the AC3 error before writing anything; otherwise copies each pair to `join(outDir, to)`.
- `tools/cli-gallery.ts`: the entry run by `packages/cli`'s `build` script; calls `copyGallery(ROOT, join(ROOT, "packages/cli/dist/gallery"), <packages/cli dependencies>)` and turns a thrown error into `fail(message)`.
- `packages/cli/dist/gallery/apps/gallery/` — the gallery root T-0435 starts Vite in (`vite.config.ts` resolves `../..` to `dist/gallery`, so its aliases find the copied library source).
- `packages/cli/package.json` runtime dependencies (exact pins, per D-030): `@base-ui/react 1.9.0`, `@fontsource-variable/jetbrains-mono 5.3.0`, `@tanstack/react-table 9.3.1`, `@tanstack/react-virtual 3.14.28`, `@vitejs/plugin-react 6.3.0`, `cmdk 1.1.1`, `embla-carousel-react 8.6.0`, `lightweight-charts 5.3.0`, `lucide-react 1.81.0` (imported by 14 component examples and 3 recipes), `react 19.3.1`, `react-day-picker 10.0.2`, `react-dom 19.3.1`, `react-is 19.3.1`, `recharts 3.11.3`, `vite 8.4.0`, plus the existing `@jplimack/styles workspace:*` (fonts and `create-theme`).
- `manifestPlugin` regenerates only when `tools/manifest.ts` exists under its root (AC4).

## Relies on
- T-0353 — `apps/gallery/vite-plugin-manifest.ts` in its served-index form (`virtual:jp-manifest-index`, importing `toManifestIndex` from `./src/manifest-index.ts`), the version step 5 edits and the copy set carries.
- T-0430 — the `packages/cli` package (`packages/cli/package.json` with `dependencies`), its `build` script `rm -rf dist && tsc -p tsconfig.build.json`, and the `pack`/`pack-check` publint wiring for `dist/jplimack-styles-cli-*.tgz`.
- T-0433 — `apps/gallery/vite-plugin-theme.ts` (and, through it, T-0432's `vite-plugin-brand.ts`), which must be in the copy set.
- T-0300 — `packages/mcp/src/http-constants.ts` (no imports; exports `MCP_HTTP_PATH`, `DEFAULT_HTTP_PORT`, `LOOPBACK_HOST`), which is in the AC1 copy set because T-0302 makes `packages/mcp/src/guide.ts` import it.
- T-0421 — the `tools` vitest project, reached through T-0421 (which depends on T-0006, its only owner): `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`; neither T-0421 nor this task edits `vitest.config.ts`.

## Contract
`@jplimack/styles-cli` gains the runtime dependencies listed in Provides (approval: D-030) and ships `dist/gallery/`. No change to `@jplimack/styles` or `@jplimack/styles-mcp`.

## Measurement
- Benchmark: CLI tarball under 2 MB gzipped. Measured in the pre-flight copy: `ls -l dist/jplimack-styles-cli-*.tgz` printed 705,888 bytes (854 copied files); report the measured size.
- Eval gate: None: not applicable.

## Telemetry
None: a CLI for local use emits none.

## Fixtures
Inline source strings in `tools/cli-gallery-files.test.ts`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- D-030 is answered (A, 2026-11-29): the CLI may declare "every package the library and gallery import" as runtime dependencies; this task is written for that answer. Option A's list omitted `lucide-react`, which the copied examples and recipes import; it is added here at the workspace pin `1.81.0` (from `packages/styles/package.json` devDependencies), inside the question's scope.
- Exemplar: `tools/fixture-check.ts` and `tools/manifest.ts` (`typescript-api` use) for the tool; this is the first task that copies sources into a package.
- Pre-flight 2026-11-30 against wave 8 (T-0353, T-0361, T-0433) applied: the build notes were implemented in a copy. `missingDependencies` over the 854 copied files reported exactly the Provides list (with `lucide-react`; `react-is` is a runtime peer of `recharts`, kept per D-030); without the `apps/gallery/src/test-env.d.ts` exclusion it also reports `@testing-library/jest-dom`. AC2 returned `[]` and `["react-dom"]`; AC4's test failed before (`on` called 3 times) and passed after; `make install` (unsandboxed), `make typecheck`, `make test`, `make pack-check` passed; AC5's two `tar` counts printed `1` and `0`.
- Parallel builds: this is the only task of the wave touching `packages/cli/package.json`, `pnpm-lock.yaml`, `apps/gallery/vite-plugin-manifest.ts` and its test; no shared-file merge needed.

## Build notes
1. Read `apps/gallery/vite.config.ts` (`repoRoot = join(import.meta.dirname, "../..")` and the aliases), `apps/gallery/vite-plugin-manifest.ts`, `apps/gallery/src/pages/component-page.tsx` (the examples glob path), `tools/manifest.ts` (`import ts from "typescript-api";`), `tools/lib.ts` (`ROOT`, `fail`), `packages/cli/package.json` (T-0430).
2. `tools/cli-gallery-files.ts`:
   - `galleryFiles(root)`: the fixed files from AC1 plus a walk of `apps/gallery/src` and `packages/styles/src` with `readdirSync(dir, { withFileTypes: true, recursive: true }).filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name))`; drop `/\.test\.tsx?$/`, `packages/styles/src/test-env.d.ts` and `apps/gallery/src/test-env.d.ts` (`apps/gallery/test-fixtures/` is outside both walked directories, so nothing there is listed); map to `{ from, to: relative(root, from) }`; sort by `to` with `localeCompare`.
   - `missingDependencies(sources, dependencies)`: for each source, `ts.preProcessFile(source, true, true).importedFiles`; keep `fileName`s not starting with `.`, `/`, `node:`, `virtual:`, `@styles-src/`, `@mcp-src/`; drop type-only ones: `const head = source.slice(0, file.pos); const statement = head.slice(Math.max(head.lastIndexOf("import"), head.lastIndexOf("export")));` and skip when `/^(?:import|export)\s+type\s/.test(statement)` (this covers multi-line `import type {` lists). Map to the package name: `const parts = name.split("/"); const pkg = name.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? name);`. Return the names not in `dependencies`, unique and sorted. TypeScript's scanner reads a template literal as one token, so `import` text inside one is never reported (checked in `typescript@6.0.3`'s `preProcessFile`).
   - `copyGallery(root, outDir, dependencies)`: `const files = galleryFiles(root); const missing = missingDependencies(files.filter(({ to }) => /\.tsx?$/.test(to)).map(({ from }) => readFileSync(from, "utf8")), dependencies);` throw `new Error(`cli-gallery: add to packages/cli/package.json dependencies: ${missing.join(", ")}`)` when `missing.length > 0`; then for each pair `mkdirSync(dirname(join(outDir, to)), { recursive: true }); copyFileSync(from, join(outDir, to));`.
3. `tools/cli-gallery.ts`: `const { dependencies = {} } = JSON.parse(readFileSync(join(ROOT, "packages/cli/package.json"), "utf8")) as { dependencies?: Record<string, string> };` then `try { copyGallery(ROOT, join(ROOT, "packages/cli/dist/gallery"), dependencies); } catch (error) { fail((error as Error).message); }` and `console.log("cli-gallery: copied the gallery into packages/cli/dist/gallery");`.
4. `packages/cli/package.json`: `"build": "rm -rf dist && tsc -p tsconfig.build.json && node ../../tools/cli-gallery.ts"` (a package script, run only through `make build`, whose exported `PATH` puts the pinned node first, as for `packages/styles`' existing `build` script); add the dependencies from Provides with exactly those versions; each equals its pin in `packages/styles/package.json`, `apps/gallery/package.json` or the root `package.json` (checked 2026-11-29). `make install` (unsandboxed) to update the lockfile; when the unsandboxed run is refused, stop and report that nothing past AC2 can be verified.
5. `vite-plugin-manifest.ts`: change `import { readFileSync } from "node:fs";` to `import { existsSync, readFileSync } from "node:fs";` and make the first statement of `configureServer(server) {` `if (!existsSync(join(repoRoot, "tools/manifest.ts"))) return;`. The AC4 test goes in a new `describe("manifestPlugin outside the repository", …)` block at the end of `apps/gallery/src/vite-plugin-manifest.test.ts`; change its `node:fs` import to `import { mkdtempSync, readFileSync } from "node:fs";` and add `import { tmpdir } from "node:os";` (the file's existing `repoRoot` constant is the positive control's root). A copied gallery has no generators to run, and the manifest it ships is already current.
6. Gates: `make typecheck`, `make test`, `make build`, `make pack-check`, `make lint` (unsandboxed). Record the CLI tarball size (`ls -l dist/jplimack-styles-cli-*.tgz`) for Measurement.
7. Pitfall: pnpm in a consumer app gives the CLI's files only the CLI's own dependencies — that is why the library's dependencies are repeated here rather than reached through `@jplimack/styles`. Keep the versions identical to the library's; Renovate updates one package name across every `package.json` in a single PR, so the pins stay identical.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
