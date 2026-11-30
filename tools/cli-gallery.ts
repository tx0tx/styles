import { readFileSync } from "node:fs";
import { join } from "node:path";
import { copyGallery } from "./cli-gallery-files.ts";
import { fail, ROOT } from "./lib.ts";

const { dependencies = {} } = JSON.parse(
  readFileSync(join(ROOT, "packages/cli/package.json"), "utf8"),
) as { dependencies?: Record<string, string> };

try {
  copyGallery(ROOT, join(ROOT, "packages/cli/dist/gallery"), dependencies);
} catch (error) {
  fail((error as Error).message);
}
console.log("cli-gallery: copied the gallery into packages/cli/dist/gallery");
