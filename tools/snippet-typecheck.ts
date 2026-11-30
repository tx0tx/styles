import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { ROOT } from "./lib.ts";

export interface Snippet {
  id: string;
  code: string;
}

export interface SnippetDiagnostic {
  id: string;
  line: number;
  message: string;
}

/** A tsconfig `paths` map. */
export type PackagePaths = Record<string, string[]>;

const SAFE_ID = /^[a-z0-9-]+$/;
const DIAGNOSTIC_LINE = /^(.+?)\((\d+),\d+\): error TS\d+: (.*)$/;
const OTHER_FILE_ID = "(other)";
const LUCIDE_DECLARATIONS = "packages/styles/node_modules/lucide-react/dist/lucide-react.d.ts";

function pathsFor(root: string, entries: readonly [string, string, string]): PackagePaths {
  const [main, charts, financial] = entries;
  return {
    "@jplimack/styles": [join(root, main)],
    "@jplimack/styles/charts": [join(root, charts)],
    "@jplimack/styles/charts/financial": [join(root, financial)],
    "lucide-react": [join(root, LUCIDE_DECLARATIONS)],
  };
}

/** Maps the package names to library source. */
export function sourcePackagePaths(): PackagePaths {
  return pathsFor(ROOT, [
    "packages/styles/src/index.ts",
    "packages/styles/src/charts/index.generated.ts",
    "packages/styles/src/charts/financial/index.generated.ts",
  ]);
}

/** Maps the package names to the built declarations. */
export function builtPackagePaths(root: string = ROOT): PackagePaths {
  if (!existsSync(join(root, "packages/styles/dist/index.d.ts")))
    throw new Error("packages/styles/dist is missing: run make build");
  return pathsFor(root, [
    "packages/styles/dist/index.d.ts",
    "packages/styles/dist/charts/index.generated.d.ts",
    "packages/styles/dist/charts/financial/index.generated.d.ts",
  ]);
}

function validateIds(snippets: readonly Snippet[]): void {
  const seen = new Set<string>();
  for (const { id } of snippets) {
    if (!SAFE_ID.test(id))
      throw new Error(`snippet id ${JSON.stringify(id)} must match ${SAFE_ID}`);
    if (seen.has(id)) throw new Error(`duplicate snippet id ${id}`);
    seen.add(id);
  }
}

function parseDiagnostics(output: string, workDir: string): SnippetDiagnostic[] {
  const diagnostics: SnippetDiagnostic[] = [];
  for (const line of output.split("\n")) {
    const match = DIAGNOSTIC_LINE.exec(line);
    if (match) {
      const [, file = "", lineNumber = "0", message = ""] = match;
      const inWorkDir = dirname(resolve(workDir, file)) === resolve(workDir);
      diagnostics.push({
        id: inWorkDir ? basename(file, ".tsx") : OTHER_FILE_ID,
        line: Number(lineNumber),
        message,
      });
    } else if (/^\s/.test(line)) {
      const last = diagnostics.at(-1);
      if (last) last.message += `\n${line}`;
    }
  }
  return diagnostics;
}

/** Typechecks each snippet as a consumer would, with one tsc run; diagnostics are keyed by snippet id. */
export function typecheckSnippets(
  snippets: readonly Snippet[],
  paths: PackagePaths,
  workDir: string,
): SnippetDiagnostic[] {
  validateIds(snippets);
  if (snippets.length === 0) return [];
  mkdirSync(workDir, { recursive: true });
  for (const { id, code } of snippets) writeFileSync(join(workDir, `${id}.tsx`), code);
  const tsconfigPath = join(workDir, "tsconfig.json");
  writeFileSync(
    tsconfigPath,
    JSON.stringify({
      extends: join(ROOT, "tsconfig.base.json"),
      compilerOptions: { noEmit: true, declaration: false, types: [], paths },
      files: snippets.map(({ id }) => `${id}.tsx`),
    }),
  );
  try {
    execFileSync(join(ROOT, "node_modules/.bin/tsc"), ["-p", tsconfigPath, "--pretty", "false"], {
      encoding: "utf8",
      cwd: workDir,
    });
    return [];
  } catch (error) {
    const stdout = (error as { stdout?: string }).stdout ?? "";
    const diagnostics = parseDiagnostics(stdout, workDir);
    if (diagnostics.length === 0) throw new Error(`tsc failed: ${stdout}`);
    return diagnostics;
  }
}
