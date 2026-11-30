---
id: T-0435
title: Preview the whole library in an app's theme and brand with jp-styles gallery
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0118
implements: []
depends_on: [T-0434, T-0432, T-0433, T-0431]
awaits: []
lanes: []
touches: [packages/cli/src/gallery.ts, packages/cli/src/gallery.test.ts, packages/cli/src/cli.ts, packages/cli/src/fixtures, packages/cli/tsconfig.json]
reuses: [T-0430, T-0432, T-0433, T-0434]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m0/T-0118-jp-styles-cli-theme-build-gallery-with-a.md — '`gallery --theme ./theme.css --brand ./brand.ts` so a consumer views the whole library in its own theme and brand'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0431, T-0432, T-0433, T-0434]
---

## Outcome
An app developer can run `jp-styles gallery --theme ./theme.css --brand ./brand.tsx` in their project and browse every component, doc and brand-book page in their own theme and brand.

## Out of scope
- Building the theme file: `jp-styles theme build` (T-0431); this command takes the CSS it produced.
- A static export of the themed gallery: not planned.
- Opening a browser automatically: not planned (the URL is printed).
- Looking at the themed gallery in a browser: not done (the owner stopped browser checks); AC1 proves the brand and theme class are served, AC5 that the packed command starts.

## Acceptance criteria
In the tests, `FIXTURES = join(import.meta.dirname, "fixtures")` and `GALLERY_ROOT = join(import.meta.dirname, "../../../apps/gallery")` (the repository's gallery, same layout as the bundle).
- AC1. Given `startGallery({ galleryRoot: GALLERY_ROOT, brand: join(FIXTURES, "acme-brand.tsx"), theme: join(FIXTURES, "acme-theme.css"), port: 0 })` from `packages/cli/src/gallery.ts`, when it resolves, then `brandName` is `"Acme"`, `(await server.ssrLoadModule("virtual:jp-theme")).className` is `"jp-theme-acme"`, and `fetch(url)` returns status 200 with a body containing `<div id="root">`.
- AC2. Given no `brand` and no `theme`, when `startGallery({ galleryRoot: GALLERY_ROOT, port: 0 })` resolves, then `brandName` is `"JPlimack"` and `virtual:jp-theme`'s `className` is `undefined`.
- AC3. Given `brand: "missing.tsx"` or `theme: "missing.css"` (relative to the working directory, not present), when `startGallery` is called, then it rejects with a `GalleryInputError` whose message is `cannot read missing.tsx` (or `missing.css`; the path as given); given a theme file containing `.card { color: red; }`, it rejects with a `GalleryInputError` whose message is `<absolute path> has no .jp-theme-<name> class: build it with jp-styles theme build`; in each case no server starts and the three `JP_GALLERY_*` variables are unchanged. Through the command, each returns `2` with `jp-styles: <message>` on stderr. Positive control: AC1's files start a server.
- AC4. Given `runGallery(["--brand", acme, "--port", "0"], io, signal, GALLERY_ROOT)`, when the server is listening, then stdout is exactly `` [`Gallery for Acme at ${url}`, "Press Ctrl+C to stop."] ``; when `signal` aborts, the server closes (a `fetch(url)` afterwards rejects) and `runGallery` resolves to `0`. Given `--port abc` or `--port 70000`, it returns `2` with the command's usage on stderr and starts nothing.
- AC5. Given `make pack-check` has built `packages/cli/dist/` (with T-0434's `dist/gallery/apps/gallery/`), when `bin/node-v26.13.1-darwin-arm64/bin/node packages/cli/dist/bin.js gallery --port 0` runs from the repository root (no `galleryRoot`, so `DEFAULT_GALLERY_ROOT` is used), then stdout is `Gallery for JPlimack at http://127.0.0.1:<port>/` and `Press Ctrl+C to stop.`, a `fetch` of that URL returns 200, and SIGINT ends the process with exit code 0; and `node packages/cli/dist/bin.js gallery --help` prints the usage and exits 0.

## Cases not decided here
- `--port` already in use: Vite picks the next free port (`strictPort: false`) and the printed URL is the real one, decided here.
- `--host`: not offered; the server listens on `127.0.0.1` only, decided here (a local preview, nothing exposed).
- A consumer brand importing their own `react` copy: `resolve.dedupe: ["react", "react-dom"]` makes every import use the CLI's React, decided here.
- `--help` (`jp-styles gallery --help`): prints the usage lines to stdout and returns `0`, decided here (asserted with AC4's test file as an extra case).

## Tests to write first
All in `packages/cli/src/gallery.test.ts` (vitest `cli`, `make test FILTER=gallery.test`). Each fails before because `./gallery.ts` does not exist. Constants: `FIXTURES = join(import.meta.dirname, "fixtures")`, `GALLERY_ROOT = join(import.meta.dirname, "../../../apps/gallery")`, `START_TIMEOUT_MS = 60_000` passed as the third argument of every `it` that starts a server (AC1, AC2, AC4; a cold Vite start can pass vitest's 5 s default). `afterEach` closes any server a test started and restores `JP_GALLERY_BRAND`, `JP_GALLERY_BRAND_EXPORT` and `JP_GALLERY_THEME` from values saved in `beforeEach` (deleting a variable that was unset).
- AC1 — "serves the gallery with the given brand and theme" — asserts `brandName` `"Acme"`, the `className` `"jp-theme-acme"`, `response.status` `200` and `(await response.text()).includes('<div id="root">')` `true`.
- AC2 — "falls back to the library brand and no theme" — asserts `brandName` `"JPlimack"` and the `className` `undefined`.
- AC3 — "refuses missing or unusable files before starting" — for each of the three inputs, asserts `startGallery(...)` rejects with an instance of `GalleryInputError` and the exact message, and `process.env.JP_GALLERY_BRAND` is still the saved value; then `runGallery(["--brand", "missing.tsx"], io, new AbortController().signal)` resolves to `2` with `stderr[0]` `"jp-styles: cannot read missing.tsx"`.
- AC4 — "prints the URL and stops when aborted" — calls `runGallery(["--brand", join(FIXTURES, "acme-brand.tsx"), "--port", "0"], io, controller.signal, GALLERY_ROOT)` (the source tree has no `dist/gallery`, so the default root cannot be used in tests); the io's `stdout` pushes each line and resolves a `ready` promise on `"Press Ctrl+C to stop."`; after `await ready`, reads `url` from `/at (\S+)$/.exec(stdout[0])`, asserts the two stdout lines, calls `controller.abort()`, asserts the run resolves to `0` and `await expect(fetch(url)).rejects.toThrow()`; and `runGallery(["--port", value], io, signal)` resolves to `2` for `"abc"` and `"70000"`.
- AC5 — command check recorded in the report (Build notes step 7): the two stdout lines, the HTTP status, the exit code, and the `--help` output. Before this task `node packages/cli/dist/bin.js gallery` prints `jp-styles: unknown command "gallery"` and exits 2.

## Provides
- `packages/cli/src/gallery.ts`:
  - `export interface GalleryOptions { galleryRoot?: string | undefined; brand?: string | undefined; brandExport?: string | undefined; theme?: string | undefined; port?: number | undefined }` (`| undefined` so `parseArgs` values pass through under `exactOptionalPropertyTypes`).
  - `export class GalleryInputError extends Error {}` — a problem with the command's inputs (exit 2).
  - `export async function startGallery(options: GalleryOptions): Promise<{ server: ViteDevServer; url: string; brandName: string }>` — validates files first and throws `GalleryInputError` before touching the environment (AC3), sets `JP_GALLERY_BRAND`, `JP_GALLERY_BRAND_EXPORT`, `JP_GALLERY_THEME` for the gallery's Vite config, listens on `127.0.0.1`.
  - `export async function runGallery(args: string[], io: CliIo, signal: AbortSignal, galleryRoot?: string): Promise<number>` — parses options, starts the gallery (`galleryRoot` passed through to `startGallery`; `undefined` means `DEFAULT_GALLERY_ROOT`), prints the two lines, waits for `signal` or `SIGINT`, closes the server (AC4).
  - `export const galleryCommand: Command` registered as `COMMANDS.gallery` (`usage: "gallery [--theme <css>] [--brand <tsx>]"`, `summary: "Browse every component in your theme and brand"`), whose `run(args, io)` is `runGallery(args, io, new AbortController().signal)` (only `SIGINT` stops it). Options `--theme`, `--brand`, `--brand-export` (default `default`), `--port` (default 5173), `--help`.
- Default `galleryRoot`: `fileURLToPath(new URL("./gallery/apps/gallery/", import.meta.url))` (i.e. `dist/gallery/apps/gallery/` beside `dist/gallery.js`).
- `packages/cli/tsconfig.json` path `"@jplimack/styles/brand": ["../styles/src/brand/index.ts"]`, so the copied `acme-brand.tsx` fixture typechecks without a library build.

## Relies on
- T-0430 and T-0431 — `COMMANDS` from `packages/cli/src/cli.ts`, and `Command`, `CliIo`, `EXIT_OK`, `EXIT_FAILURE`, `EXIT_USAGE` from `packages/cli/src/command.ts` (T-0431 moves them there to break an import cycle; import them from `./command.ts`, never from `./cli.ts`).
- T-0434 — `packages/cli/dist/gallery/apps/gallery/` in the package with the library and MCP sources it reads, and the runtime dependencies (`vite` among them).
- T-0432 — `JP_GALLERY_BRAND` / `JP_GALLERY_BRAND_EXPORT` read by the gallery's Vite config (empty means the library brand), `virtual:jp-brand`, and the fixture `apps/gallery/test-fixtures/acme-brand.tsx`.
- T-0433 — `JP_GALLERY_THEME`, `virtual:jp-theme` (`className: string | undefined`), its no-class error text, and the fixture `apps/gallery/test-fixtures/acme-theme.css`.
- T-0431 — fixtures directory `packages/cli/src/fixtures/` (excluded from the build) and the `theme build` output format the theme option expects.

## Contract
New CLI command `jp-styles gallery [--theme <css>] [--brand <tsx>] [--brand-export <name>] [--port <n>]`. Exit codes 0 / 2 as in T-0430 (1 when Vite fails to start, with its message).

## Measurement
- Benchmark: time from command start to the "Gallery for" line under 5 s on a warm install (provisional: no evidence yet; Vite's dependency pre-bundling dominates the first run).
- Eval gate: None: not applicable.

## Telemetry
None: a CLI for local use emits none.

## Fixtures
Copy `apps/gallery/test-fixtures/acme-brand.tsx` and `acme-theme.css` (T-0432, T-0433) into `packages/cli/src/fixtures/` (the CLI tests must not reach into the gallery's test folder by relative path, because the gallery copy in `dist` excludes it).

## Readiness
All Definition of Ready items hold.

## Readiness notes
D-030 is answered (A, 2026-11-29); this task is written for that answer. Exemplar: T-0431 (`themeBuildCommand`, `parseThemeArgs` and their tests). Pre-flighted 2026-11-30 in a scratch copy of main plus wave 9 (T-0434 applied): the build notes were applied as written; `make typecheck`, `make test` (the four `gallery.test.ts` tests pass in about 1 s warm), `make pack-check` and the AC5 command check passed. No file is shared with another wave-10 task.

## Build notes
1. Read `packages/cli/src/cli.ts` and `theme-build.ts` (command shape), `apps/gallery/vite.config.ts` (env variables from T-0432/T-0433), `apps/gallery/vite-plugin-theme.ts` (the class regex and message this task repeats so AC3 fails fast).
2. Fixtures: copy `apps/gallery/test-fixtures/acme-brand.tsx` and `apps/gallery/test-fixtures/acme-theme.css` unchanged into `packages/cli/src/fixtures/` (the CLI tests must not reach into the gallery's test folder, which the bundle excludes; `src/fixtures` is already excluded from the CLI build by T-0431). Add the `@jplimack/styles/brand` path to `packages/cli/tsconfig.json` (Provides).
3. `startGallery`: `const galleryRoot = options.galleryRoot ?? DEFAULT_GALLERY_ROOT;` For `brand` and `theme` when given: `if (!existsSync(resolve(value))) throw new GalleryInputError(`cannot read ${value}`);`. For `theme`: `const themeFile = resolve(theme); if (!/\.(jp-theme-[a-z0-9-]+)/.test(readFileSync(themeFile, "utf8"))) throw new GalleryInputError(`${themeFile} has no .jp-theme-<name> class: build it with jp-styles theme build`);`. Only then set `process.env.JP_GALLERY_BRAND = brand ? resolve(brand) : "";`, `process.env.JP_GALLERY_BRAND_EXPORT = brandExport ?? "default";`, `process.env.JP_GALLERY_THEME = theme ? resolve(theme) : "";`. Then:
   ```ts
   const server = await createServer({
     configFile: join(galleryRoot, "vite.config.ts"),
     root: galleryRoot,
     logLevel: "warn",
     server: {
       host: "127.0.0.1",
       port: options.port ?? DEFAULT_PORT,
       strictPort: false,
       // Merged with the config's own list: lets Vite serve the app's node_modules (fonts, React).
       fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
     },
     resolve: { dedupe: ["react", "react-dom"] },
   });
   await server.listen();
   const url = server.resolvedUrls?.local[0];
   if (!url) {
     await server.close();
     throw new Error("the gallery server reported no URL");
   }
   const brandModule = (await server.ssrLoadModule("virtual:jp-brand")) as { default: { name: string } };
   return { server, url, brandName: brandModule.default.name };
   ```
   Constants `DEFAULT_PORT = 5173`, `MAX_PORT = 65535`, `DEFAULT_GALLERY_ROOT = fileURLToPath(new URL("./gallery/apps/gallery/", import.meta.url))`. Imports `createServer`, `searchForWorkspaceRoot`, `type ViteDevServer` from `vite`. Vite merges inline `server.fs.allow` with the config file's by concatenation.
4. Parsing, copied from `parseThemeArgs` in `theme-build.ts` so `values` keeps its inferred type under `exactOptionalPropertyTypes`: `function parseGalleryArgs(args: string[]) { try { return parseArgs({ args, strict: true, options: { theme: { type: "string" }, brand: { type: "string" }, "brand-export": { type: "string" }, port: { type: "string" }, help: { type: "boolean", short: "h" } } }).values; } catch { return undefined; } }`. `const USAGE = ["Usage: jp-styles gallery [--theme <css>] [--brand <tsx>] [--brand-export <name>] [--port <n>]", "", "  --theme <css>                A stylesheet from jp-styles theme build", "  --brand <tsx>                A module whose default export is a defineBrand() result", "  --brand-export <name>        Use this named export instead of default", "  --port <n>                   Port to listen on (default 5173)", "  -h, --help                   Show this help"];`. `runGallery(args, io, signal, galleryRoot?)`: `const values = parseGalleryArgs(args);` — `undefined`: usage to stderr, return `EXIT_USAGE`. `values.help`: usage to stdout, return `EXIT_OK`. Port: `const port = values.port === undefined ? DEFAULT_PORT : Number(values.port);` and when `!Number.isInteger(port) || port < 0 || port > MAX_PORT`, usage to stderr and return `EXIT_USAGE`. Start in `try`: `startGallery({ galleryRoot, brand: values.brand, brandExport: values["brand-export"], theme: values.theme, port })`; in `catch (error)` print `` `jp-styles: ${(error as Error).message}` `` to stderr and return `error instanceof GalleryInputError ? EXIT_USAGE : EXIT_FAILURE`. Print `` `Gallery for ${brandName} at ${url}` `` and `"Press Ctrl+C to stop."`. Wait: `await new Promise<void>((resolve) => { const stop = () => { process.off("SIGINT", stop); signal.removeEventListener("abort", stop); resolve(); }; process.once("SIGINT", stop); signal.addEventListener("abort", stop, { once: true }); });` then `await server.close();` and return `EXIT_OK`.
5. `cli.ts`: add `import { galleryCommand } from "./gallery.ts";` directly below the `./command.ts` import, and change `export const COMMANDS: Record<string, Command> = { "theme build": themeBuildCommand };` to a multi-line object holding `"theme build": themeBuildCommand,` then `gallery: galleryCommand,`. `cli.test.ts` passes its own command table, so it needs no change. `packages/cli/tsconfig.json`: add `"@jplimack/styles/brand": ["../styles/src/brand/index.ts"]` as the last entry of `paths` (after `create-theme`).
6. Gates: `make typecheck`, `make test`, `make pack-check` (it runs `make build`), then an unsandboxed `make lint`; when that run is refused, report lint as not run.
7. AC5 command check, from the repository root after `make pack-check`: `bin/node-v26.13.1-darwin-arm64/bin/node packages/cli/dist/bin.js gallery --help; echo "exit $?"` (usage, `exit 0`), then save this as `$TMPDIR/gallery-smoke.mjs` and run `bin/node-v26.13.1-darwin-arm64/bin/node $TMPDIR/gallery-smoke.mjs "$PWD/bin/node-v26.13.1-darwin-arm64/bin/node" packages/cli/dist/bin.js` — it must print `status 200`, the two lines and `exit 0`:
   ```js
   import { spawn } from "node:child_process";
   const [node, bin] = process.argv.slice(2);
   const child = spawn(node, [bin, "gallery", "--port", "0"], { stdio: ["ignore", "pipe", "inherit"] });
   let out = "";
   const timer = setTimeout(() => { console.log("timed out"); child.kill("SIGKILL"); process.exit(1); }, 40_000);
   child.on("exit", (code) => { clearTimeout(timer); console.log(out.trim()); console.log(`exit ${code}`); });
   child.stdout.on("data", async (chunk) => {
     out += chunk;
     const url = /at (\S+)/.exec(out)?.[1];
     if (url && out.includes("Ctrl+C")) {
       console.log(`status ${(await fetch(url)).status}`);
       child.kill("SIGINT");
     }
   });
   ```
8. Pitfall: `make test` runs the `cli` project in Node; starting Vite there is fine but slow (a few seconds per server). AC1, AC2 and AC4 each start one; AC3 starts none.

## Evidence
- Built by a Sonnet builder from this specification, commit 7444088, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2633 passed. `make test-react18`: 2633 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make gallery-budget`: 151,309 / 160,000 JS. `make generate-check`: pass.
