/**
 * Typechecks every published example and recipe in the manifest against the built package,
 * as an app that pasted it would.
 */
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "../packages/styles/src/internal/define.ts";
import { ROOT } from "./lib.ts";
import { builtPackagePaths, type Snippet, typecheckSnippets } from "./snippet-typecheck.ts";

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const manifest = JSON.parse(
  readFileSync(join(ROOT, "packages/styles/manifest.generated.json"), "utf8"),
) as Manifest;
const snippets: Snippet[] = [
  ...manifest.components.flatMap((component) =>
    component.examples.map((example) => ({
      id: `${component.slug}-${kebab(example.name)}`,
      code: example.code,
    })),
  ),
  ...manifest.recipes.map((recipe) => ({ id: `recipe-${recipe.slug}`, code: recipe.code })),
];
const workDir = join(ROOT, "dist/examples-check");
rmSync(workDir, { recursive: true, force: true });
const diagnostics = typecheckSnippets(snippets, builtPackagePaths(), workDir);
for (const { id, line, message } of diagnostics) console.error(`${id}:${line}: ${message}`);
console.log(`examples-check: ${snippets.length} snippets, ${diagnostics.length} errors`);
if (diagnostics.length > 0) process.exit(1);
