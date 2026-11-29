/**
 * Proves the packed library works in a real consumer app. Run from a fixture
 * directory: installs the tarball from dist/, builds the app with Next.js and
 * checks the static output.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fail, ROOT } from "./lib.ts";

const fixtureDir = process.cwd();
const fixture = basename(fixtureDir);
const pnpm = process.env.PNPM ?? fail("PNPM must point at the pinned pnpm binary");
const SHARED_FILES = ["layout.tsx", "page.tsx"];
/** Markup and CSS every fixture's static export must contain. */
const REQUIRED_HTML = ['class="jp-button"', 'class="jp-logo"', "localStorage.getItem"];
const REQUIRED_CSS = [".jp-button", "--jp-accent-hue:150", "color-scheme:dark"];

function run(command: string, args: string[]): void {
  execFileSync(command, args, { cwd: fixtureDir, stdio: "inherit" });
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

const tarball = readdirSync(join(ROOT, "dist")).find((file) =>
  /^jplimack-styles-\d.*\.tgz$/.test(file),
);
if (!tarball) fail("no packed tarball in dist/: run `make pack` first");
mkdirSync(join(fixtureDir, "vendor"), { recursive: true });
copyFileSync(join(ROOT, "dist", tarball), join(fixtureDir, "vendor/jplimack-styles.tgz"));
for (const file of SHARED_FILES)
  copyFileSync(join(ROOT, "fixtures/_shared", file), join(fixtureDir, "app", file));

// The fixture is its own project, outside the workspace, exactly like a consumer.
run(pnpm, ["install", "--ignore-workspace", "--no-lockfile", "--force"]);
run(pnpm, ["exec", "next", "build"]);

const output = walk(join(fixtureDir, "out"));
const html = readFileSync(join(fixtureDir, "out/index.html"), "utf8");
const css = output
  .filter((file) => file.endsWith(".css"))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n")
  .replace(/:\s+/g, ":");

const missing = [
  ...REQUIRED_HTML.filter((needle) => !html.includes(needle)).map(
    (needle) => `HTML is missing ${needle}`,
  ),
  ...REQUIRED_CSS.filter((needle) => !css.includes(needle)).map(
    (needle) => `CSS is missing ${needle}`,
  ),
];
if (missing.length > 0) fail(`${fixture}: ${missing.join("; ")}`);
console.log(
  `fixture ${fixture}: installed ${tarball}, built, and the static output has library markup and styles`,
);
