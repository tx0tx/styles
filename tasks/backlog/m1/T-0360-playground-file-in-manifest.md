---
id: T-0360
title: Record a component's composed playground in the manifest
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: ""
implements: []
depends_on: [T-0303, T-0437]
awaits: []
lanes: []
touches: [packages/styles/src/internal/define.ts, tools/playground-source.ts, tools/playground-source.test.ts, tools/manifest.ts, tools/pack-check.ts, packages/styles/tsconfig.build.json, packages/styles/src/manifest.test.tsx, packages/styles/src/components/dialog/dialog.playground.tsx, packages/styles/src/components/dialog/dialog.meta.ts, packages/styles/manifest.generated.json, .claude/skills/new-component/references/contract.md]
reuses: [T-0437]
profile: ""
relates_to: []
derived_from: "E-005: decide the composed-playground mechanism and specify it"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303, T-0437]
---

## Outcome
A component can ship a `<slug>.playground.tsx` whose composed JSX the manifest records and the generated suite renders on the server and checks with axe.

## Out of scope
- The gallery rendering the composed playground: T-0361.
- Playground files for components other than Dialog: T-0363, T-0364, T-0365.
- Making a composed playground mandatory for multi-part components: T-0366.
- Exposing `playgroundJsx` through the MCP server: not planned; MCP serves examples, which are complete programs.

## The mechanism (decided here)
A component opts in with a file `packages/styles/src/components/<slug>/<slug>.playground.tsx` that exports exactly one function in this exact shape (Biome's formatting of a multi-line JSX return; the full Dialog file is in Build notes 4):

```tsx
export function Playground(props: DialogProps) {
  return (
    <Dialog {...props}>
      <DialogTrigger>Open</DialogTrigger>
    </Dialog>
  );
}
```

- The parameter type is the root part's props interface, `<meta.name>Props`.
- `{...props}` appears exactly once, on the root part's element (which may sit inside a wrapper element).
- The body is a single `return ( … );` with no hooks, so the JSX alone is a usable snippet.
- `meta.playground` must be present (its `props` are the initial props passed to `Playground`), and `meta.playground.children` must be absent (the file supplies the children).
- `tools/manifest.ts` stores the JSX (dedented four spaces) as `ComponentDoc.playgroundJsx`. The gallery (T-0361) replaces `{...props}` with the current attributes to show the code.

A separate file was chosen over pointing at an existing example because examples must take no props (`EXAMPLE_PATTERN` in `tools/manifest.ts` matches `export function Name()`), a props-taking function inside an examples file would be swallowed into the previous example's snippet, and examples are complete programs with hooks while the playground needs a props-driven tree.

## Acceptance criteria
- AC1. Given source text `export function Playground(props: DialogProps) {\n  return (\n    <Dialog {...props}>\n      <DialogTrigger>Open</DialogTrigger>\n    </Dialog>\n  );\n}\n`, when `extractPlaygroundJsx("dialog", "Dialog", source)` runs, then it returns `<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>`.
- AC2. Given source whose function has another shape (no `Playground` export, a body with `const x = 1;` before `return`, or a parameter typed `TabsProps` for root `Dialog`), when it runs, then it throws an `Error` whose message is exactly ``dialog.playground.tsx must export `export function Playground(props: DialogProps)` whose body is one `return ( … );` ``. Positive control: AC1's source does not throw.
- AC3. Given JSX with zero or two `{...props}` spreads, when it runs, then it throws an `Error` with message `dialog.playground.tsx must spread {...props} exactly once, on the Dialog element`. Positive control: AC1 (one spread) does not throw.
- AC4. Given `dialog.playground.tsx` and `playground: {}` in `dialog.meta.ts`, when `make generate` runs, then `jq -r '.components[] | select(.slug == "dialog") | .playgroundJsx' packages/styles/manifest.generated.json | head -1` prints `<Dialog {...props}>`. Positive control: `jq '.components[] | select(.slug == "button") | has("playgroundJsx")' packages/styles/manifest.generated.json` prints `false`.
- AC5. Given the generated suite in `packages/styles/src/manifest.test.tsx`, when `make test` runs, then a `Dialog playground` block passes `renders on the server` (`renderToString` of `Playground` with `meta.playground.props` is not `""`) and `renders on the client without accessibility violations` (`axeViolations` equals `[]`), and the guard `has at least one composed playground` passes. Positive control: before `dialog.playground.tsx` exists the guard fails (`expect(composed.length).toBeGreaterThan(0)` with 0).
- AC6. Given `make pack-check`, when it runs, then no `*.playground.js` or `*.playground.d.ts` file is in `packages/styles/dist` (excluded from the build and listed in `FORBIDDEN_IN_DIST`). Positive control: temporarily removing the tsconfig exclusion makes pack-check report `error: @jplimack/styles: dist/components/dialog/dialog.playground.js should not ship` (and the same line for `dialog.playground.d.ts`; reverted).

## Cases not decided here
- A playground file present while `meta.playground` is absent, or with `meta.playground.children` set: `tools/manifest.ts` fails `make generate` with `error: dialog: a playground file needs meta.playground without children` — covered by the manual generator check in Tests (generator scripts are not unit tested; the message is fixed here).
- Components with more than one part and no playground file: allowed until T-0366.
- JSX indented other than by Biome's four spaces: Biome formats every file on `make fmt`, so only the four-space form is accepted (AC2's shape error).

## Tests to write first
- AC1 — `extracts the JSX returned by Playground` — `tools/playground-source.test.ts`, vitest project `tools` (owned by T-0006, reached through T-0437) — `expect(extractPlaygroundJsx("dialog", "Dialog", source)).toBe("<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>")`; fails because `./playground-source.ts` does not exist.
- AC2 — `rejects a file without the Playground signature`, `rejects statements before the return`, `rejects a parameter typed for another part` — same file — each `expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow("dialog.playground.tsx must export `export function Playground(props: DialogProps)` whose body is one `return ( … );`")`; fails for the same reason.
- AC3 — `rejects JSX without a props spread`, `rejects JSX with two props spreads` — same file — `toThrow("dialog.playground.tsx must spread {...props} exactly once, on the Dialog element")`.
- AC4 — after `make generate`, the two `jq` commands in AC4 print `<Dialog {...props}>` and `false`; before this task the first prints `null`. Recorded in the report.
- AC5 — the new guard and `describe.each` block in `packages/styles/src/manifest.test.tsx`, vitest project `styles` — fails until `dialog.playground.tsx` exists and the manifest records `playgroundJsx` (the guard sees 0 composed playgrounds).
- AC6 — `make pack-check` (exit 0), then the temporary-removal control (the exact `should not ship` lines in AC6), recorded in the report. Before this task the control cannot be run (no playground file exists), and `make pack-check` alone already exits 0, so the control is what proves the exclusion.
- Generator guard (Cases) — run `make generate` once with `children: "x"` added to Dialog's `playground`, confirm the exact error line, revert; recorded in the report.

## Provides
- `packages/styles/src/internal/define.ts`: `ComponentDoc.playgroundJsx?: string` (JSDoc: "JSX of `<slug>.playground.tsx` with `{...props}` where the root part's props go."), and the `ComponentMeta.playground` JSDoc extended to describe the file.
- `tools/playground-source.ts`: `export function extractPlaygroundJsx(slug: string, rootName: string, source: string): string` — throws `Error` with the messages in AC2 and AC3.
- Generated manifest data: each component with a playground file carries the optional `playgroundJsx` field above (AC4); every other component carries no such key.
- `packages/styles/src/manifest.test.tsx`: a guard `has at least one composed playground` and a generated `"$name playground"` suite over every component with `playgroundJsx` (AC5).
- `packages/styles/src/components/dialog/dialog.playground.tsx`: `export function Playground(props: DialogProps)` — the first adopter and the pattern T-0363 to T-0365 copy.
- `FORBIDDEN_IN_DIST` in `tools/pack-check.ts` rejects `*.playground.js` and `*.playground.d.ts` (AC6).
- The file convention, documented in `.claude/skills/new-component/references/contract.md`'s folder contract.

## Relies on
- T-0303 — `FORBIDDEN_IN_DIST` in `tools/pack-check.ts`, now `/\.(test|examples|meta|recipe)\.(js|d\.ts)$/`, and the `"src/**/*.recipe.tsx"` entry it added last in `packages/styles/tsconfig.build.json` `exclude`; this task extends both and must keep `recipe`. Also `readExamples(slug, pathOf)`, which T-0303 kept as a wrapper over `readExampleFile` and which the component loop still calls (Build notes 3 anchors on that line).
- T-0437 — the vitest project `tools` (`environment: "node"`, `include: ["tools/*.test.ts"]`) in `vitest.config.ts`, owned by T-0006 and reached through T-0437 (which depends on T-0006); this task does not edit `vitest.config.ts`.

## Contract
Additive, not breaking: a new optional field `playgroundJsx?: string` on the exported type `ComponentDoc` and in the published `manifest.json`. No export, prop, token, class or CSS variable is renamed or removed. Commit as `feat:`.

## Measurement
- Benchmark: None: `make generate` gains one file read per component; no hot path.
- Size: `make pack-check` must still pass (playground files never ship).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline source strings in `tools/playground-source.test.ts` (AC1's source, and variants for AC2 and AC3). The real fixture is `dialog.playground.tsx` (Build notes 4), built from the `Confirmation` example in `dialog.examples.tsx`; T-0361 relies on its "Delete project" trigger.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Permission: `.claude/skills/` is write-protected in the agent sandbox, so the builder does not attempt the `contract.md` edit (Build notes 8); it puts the exact paragraph from Build notes 8 in its report, lists the edit as not made, and the lead applies it.
Pre-flighted 2026-11-29 against main after wave 4 (7cf2774) on a scratch copy. T-0303 had changed `FORBIDDEN_IN_DIST` to `(test|examples|meta|recipe)` and added `"src/**/*.recipe.tsx"` to the build exclude, so Build notes 6 now extend both instead of replacing the regex (which would have let recipe files ship); T-0303 is now a dependency. Pack-check reports paths relative to the package (`dist/components/…`), so AC6's control line was corrected. Build notes 2's code is written out (the old "name `DEDENT` if used" step was conditional). Applied verbatim with T-0211 and T-0438: the six `playground-source` tests fail first on the missing module then pass; the guard fails with 0 composed playgrounds before `dialog.playground.tsx` exists; `make generate` gives `<Dialog {...props}>` and `false` for the AC4 `jq` commands and `["dialog"]` for the Build notes 9 check; the generator guard prints `error: dialog: a playground file needs meta.playground without children`; `make typecheck`, `make test` (2433 tests), `make pack-check` pass; with the exclude removed pack-check printed the two AC6 lines. Not run: `make test-consumers`. Known until T-0361 lands: Dialog's gallery page shows a playground rendering the bare `Dialog` root (no trigger), because `playground: {}` turns the existing root-only playground on.

## Build notes
1. Read `tools/manifest.ts` (whole file; `readExamples` and the component loop near the end), `tools/lib.ts` (`fail`, `COMPONENTS_DIR`), `packages/styles/src/internal/define.ts`, `packages/styles/src/manifest.test.tsx`, `tools/pack-check.ts` (`FORBIDDEN_IN_DIST`), `packages/styles/tsconfig.build.json`, and `packages/styles/src/components/dialog/dialog.examples.tsx` (`Confirmation`).
2. Write `tools/playground-source.test.ts` first, exactly:
   ```ts
   import { describe, expect, it } from "vitest";
   import { extractPlaygroundJsx } from "./playground-source.ts";

   const SHAPE_ERROR =
     "dialog.playground.tsx must export `export function Playground(props: DialogProps)` whose body is one `return ( … );`";
   const SPREAD_ERROR =
     "dialog.playground.tsx must spread {...props} exactly once, on the Dialog element";
   const GOOD =
     "export function Playground(props: DialogProps) {\n  return (\n    <Dialog {...props}>\n      <DialogTrigger>Open</DialogTrigger>\n    </Dialog>\n  );\n}\n";

   describe("extractPlaygroundJsx", () => {
     it("extracts the JSX returned by Playground", () => {
       expect(extractPlaygroundJsx("dialog", "Dialog", GOOD)).toBe(
         "<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>",
       );
     });

     it("rejects a file without the Playground signature", () => {
       const source = "export function Other() {}\n";
       expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SHAPE_ERROR);
     });

     it("rejects statements before the return", () => {
       const source = GOOD.replace("{\n  return (", "{\n  const x = 1;\n  return (");
       expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SHAPE_ERROR);
     });

     it("rejects a parameter typed for another part", () => {
       const source = GOOD.replace("DialogProps", "TabsProps");
       expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SHAPE_ERROR);
     });

     it("rejects JSX without a props spread", () => {
       const source = GOOD.replace(" {...props}", "");
       expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SPREAD_ERROR);
     });

     it("rejects JSX with two props spreads", () => {
       const source = GOOD.replace("<DialogTrigger>", "<DialogTrigger {...props}>");
       expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SPREAD_ERROR);
     });
   });
   ```
   `make test FILTER=playground-source` fails (`Cannot find module './playground-source.ts'`). Then create `tools/playground-source.ts`, exactly:
   ```ts
   /** Reads the composed JSX out of a `<slug>.playground.tsx` file (see the component contract). */
   const SHAPE =
     /^export function Playground\(props: (\w+)\) \{\n {2}return \(\n([\s\S]*?)\n {2}\);\n\}$/m;

   export function extractPlaygroundJsx(slug: string, rootName: string, source: string): string {
     const match = SHAPE.exec(source);
     if (!match || match[1] !== `${rootName}Props`)
       throw new Error(
         `${slug}.playground.tsx must export \`export function Playground(props: ${rootName}Props)\` whose body is one \`return ( … );\``,
       );
     const jsx = match[2] ?? "";
     if (jsx.split("{...props}").length - 1 !== 1)
       throw new Error(
         `${slug}.playground.tsx must spread {...props} exactly once, on the ${rootName} element`,
       );
     return jsx
       .split("\n")
       .map((line) => line.replace(/^ {1,4}/, ""))
       .join("\n");
   }
   ```
   (` {2}` is two spaces; Biome's lint rewrites two literal spaces in a regex to that form.) `make test FILTER=playground-source` passes 6/6.
3. `tools/manifest.ts`: add the line `import { extractPlaygroundJsx } from "./playground-source.ts";` directly after the `} from "./lib.ts";` line. In the component loop, directly before the line `  components.push({` (after the `parts[0] !== meta.name` check), insert:
   ```ts
   const playgroundFile = join(COMPONENTS_DIR, slug, `${slug}.playground.tsx`);
   let playgroundJsx: string | undefined;
   if (existsSync(playgroundFile)) {
     if (!meta.playground || meta.playground.children !== undefined)
       fail(`${slug}: a playground file needs meta.playground without children`);
     try {
       playgroundJsx = extractPlaygroundJsx(slug, meta.name, readFileSync(playgroundFile, "utf8"));
     } catch (error) {
       fail((error as Error).message);
     }
   }
   ```
   and add `    ...(playgroundJsx ? { playgroundJsx } : {}),` to the pushed object directly after the line `    examples: readExamples(slug, pathOf),`. Add ` *   <slug>.playground.tsx optional composed playground (see playground-source.ts)` to the header comment's source list, directly after the ` *   <slug>.examples.tsx  one exported function per example` line.
4. Create `packages/styles/src/components/dialog/dialog.playground.tsx` with exactly:
   ```tsx
   import { Button } from "../button/button.tsx";
   import {
     Dialog,
     DialogClose,
     DialogContent,
     DialogDescription,
     DialogFooter,
     DialogHeader,
     type DialogProps,
     DialogTitle,
     DialogTrigger,
   } from "./dialog.tsx";

   export function Playground(props: DialogProps) {
     return (
       <Dialog {...props}>
         <DialogTrigger render={<Button tone="danger" variant="outline" />}>
           Delete project
         </DialogTrigger>
         <DialogContent size="sm">
           <DialogHeader>
             <DialogTitle>Delete this project?</DialogTitle>
             <DialogDescription>
               This removes the project and its 14 deployments. You can't undo this.
             </DialogDescription>
           </DialogHeader>
           <DialogFooter style={{ paddingTop: "1.5rem" }}>
             <DialogClose render={<Button variant="ghost" tone="neutral" />}>Cancel</DialogClose>
             <DialogClose render={<Button tone="danger" />}>Delete project</DialogClose>
           </DialogFooter>
         </DialogContent>
       </Dialog>
     );
   }
   ```
   In `dialog.meta.ts` add `playground: {},` after `related`.
5. `manifest.test.tsx`: append at the end of the file (after the last top-level `it(...)`), with a blank line before it:
   ```tsx
   const playgroundModules = import.meta.glob<{ Playground: ComponentType<Record<string, unknown>> }>(
     "./components/*/*.playground.tsx",
     { eager: true },
   );
   const composed = manifest.components.filter((component) => "playgroundJsx" in component);

   function playgroundComponent(slug: string): ComponentType<Record<string, unknown>> {
     const Playground = playgroundModules[`./components/${slug}/${slug}.playground.tsx`]?.Playground;
     if (!Playground)
       throw new Error(`manifest lists a playground for ${slug} but ${slug}.playground.tsx does not export Playground`);
     return Playground;
   }

   it("has at least one composed playground", () => {
     expect(composed.length).toBeGreaterThan(0);
   });

   describe.each(composed)("$name playground", (component) => {
     const Playground = playgroundComponent(component.slug);
     const props: Record<string, unknown> =
       (component as { playground?: { props?: Record<string, unknown> } }).playground?.props ?? {};

     it("renders on the server", () => {
       expect(renderToString(<Playground {...props} />)).not.toBe("");
     });

     it("renders on the client without accessibility violations", async () => {
       const { container } = render(<Playground {...props} />);
       expect(await axeViolations(container)).toEqual([]);
     });
   });
   ```
   (The JSON import's inferred union has no `playgroundJsx` on most members, hence `in`; the cast on `playground` is there because the inferred union's `props` types differ per component.)
6. Build exclusion: in `packages/styles/tsconfig.build.json` `exclude`, add `,` after the last entry `"src/**/*.recipe.tsx"` and a new last entry `"src/**/*.playground.tsx"`; change `FORBIDDEN_IN_DIST` in `tools/pack-check.ts` from `/\.(test|examples|meta|recipe)\.(js|d\.ts)$/` to `/\.(test|examples|meta|recipe|playground)\.(js|d\.ts)$/` (keep `recipe`).
7. `define.ts`: append to the `playground` JSDoc "When `<slug>.playground.tsx` exists, the gallery renders its `Playground` export with these props instead of the bare root; see the component contract." Add `playgroundJsx?: string;` to `ComponentDoc` directly after `examples: ExampleDoc[];` (its last field), with the JSDoc from Provides as a `/** … */` line above it.
8. `contract.md` (`.claude/skills/new-component/references/contract.md`, write-protected for builders): do not edit it; copy this paragraph into the report for the lead, who adds it to the folder contract list after the `<slug>.examples.tsx` bullet, exactly: "- Optional `<slug>.playground.tsx`: `export function Playground(props: <Root>Props) { return ( <Root {...props}>…</Root> ); }` — one composed tree, no hooks, `{...props}` exactly once on the root part. Requires `playground` in the meta without `children`. Add one for every multi-part component whose root alone renders nothing useful."
9. Gates: `make generate`; then check with `jq '[.components[] | select(has("playgroundJsx")) | .slug]' packages/styles/manifest.generated.json` that the output is `["dialog"]` (the only manifest change); `make typecheck`, `make test`, `make pack-check`, `make test-consumers`, `make fmt` then `make lint` (both unsandboxed; `make fmt` re-wraps the appended test block). `make generate-check` needs git staging and is not run here.
   Parallel builds: T-0211 also edits `components.push({...})` (after the `css:` line) and `ComponentDoc` (after `css: string;`), and its `stylesheet` field and T-0306–T-0309's recipes also regenerate `manifest.generated.json`. Insert only where these notes say; when merging, resolve any conflict in `manifest.generated.json` by running `make generate`, never by hand.
10. Pitfalls: never edit `manifest.generated.json` by hand (invariant). The playground file is not an example, so do not name it `*.examples.tsx`. Dialog's playground is server-safe like its example: Dialog renders closed.

## Evidence
- Built by a Sonnet builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
