/**
 * Checks what the packages would publish:
 *   - every `exports` and `bin` target exists
 *   - nothing from tests, examples or component metadata ships
 *   - stylesheets and JavaScript entries stay within their size budgets
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";
import { entryGraph } from "./entry-size.ts";
import { ROOT } from "./lib.ts";

const PACKAGES = ["packages/styles", "packages/mcp", "packages/cli"];
/** Gzipped byte budgets. Raise deliberately, with the reason in the commit. */
const SIZE_BUDGETS: Record<string, number> = {
  "packages/styles/dist/styles.css": 40_000,
  "packages/styles/dist/styles.unlayered.css": 40_000,
  "packages/styles/dist/charts.css": 2_500,
  "packages/styles/dist/charts.unlayered.css": 2_500,
  "packages/styles/dist/marketing.css": 5_500,
  "packages/styles/dist/marketing.unlayered.css": 5_500,
  "packages/styles/dist/tokens.css": 6_000,
  "packages/styles/llms.generated.txt": 20_000,
};
/** Gzipped bytes of each entry's published module graph, dependencies excluded. Raise deliberately, with the reason in the commit. */
const JS_ENTRY_BUDGETS: Record<string, number> = {
  "packages/styles/dist/index.js": 113_500,
  "packages/styles/dist/charts/index.generated.js": 12_500,
  "packages/styles/dist/charts/financial/index.generated.js": 7_500,
};
const FORBIDDEN_IN_DIST = /\.(test|examples|meta|recipe|playground)\.(js|d\.ts)$/;

const problems: string[] = [];

function targets(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(targets);
  return [];
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

for (const packageDir of PACKAGES) {
  const absolute = join(ROOT, packageDir);
  const manifest = JSON.parse(readFileSync(join(absolute, "package.json"), "utf8")) as {
    name: string;
    exports?: unknown;
    bin?: unknown;
  };
  for (const target of [...targets(manifest.exports), ...targets(manifest.bin)]) {
    if (target.includes("*")) {
      const [before = "", after = ""] = target.split("*");
      const dir = join(absolute, before);
      const matches = existsSync(dir)
        ? readdirSync(dir).filter((file) => file.endsWith(after))
        : [];
      if (matches.length === 0)
        problems.push(`${manifest.name}: export pattern ${target} matches no files`);
    } else if (!existsSync(join(absolute, target))) {
      problems.push(`${manifest.name}: export target ${target} does not exist`);
    }
  }
  for (const file of walk(join(absolute, "dist"))) {
    if (FORBIDDEN_IN_DIST.test(file))
      problems.push(`${manifest.name}: ${relative(absolute, file)} should not ship`);
  }
}

for (const [file, budget] of Object.entries(SIZE_BUDGETS)) {
  const size = gzipSync(readFileSync(join(ROOT, file))).length;
  const status = size <= budget ? "ok" : "over";
  console.log(`${status.padEnd(4)} ${file}: ${size} / ${budget} bytes gzipped`);
  if (size > budget)
    problems.push(`${file} is ${size} bytes gzipped, over its ${budget} byte budget`);
}

for (const [file, budget] of Object.entries(JS_ENTRY_BUDGETS)) {
  const { files, gzipBytes } = entryGraph(join(ROOT, file));
  const status = gzipBytes <= budget ? "ok" : "over";
  console.log(
    `${status.padEnd(4)} ${file}: ${gzipBytes} / ${budget} bytes gzipped (${files.length} files)`,
  );
  if (gzipBytes > budget)
    problems.push(`${file} is ${gzipBytes} bytes gzipped, over its ${budget} byte budget`);
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`error: ${problem}`);
  process.exit(1);
}
console.log("pack-check: exports, contents and sizes are valid");
