/**
 * Builds every stylesheet the package publishes into packages/styles/dist:
 *   styles.css             every component except chart-entry and marketing ones, in cascade layers
 *   styles.unlayered.css   the same rules without layers, for Tailwind 3 apps
 *   charts.css, marketing.css  chart-entry and marketing components, each with an .unlayered twin
 *   css/<component>.css    one layered sheet per component
 *   tokens.css/.json       tokens on their own
 *   compat/shadcn.css      bridge from shadcn/ui variables
 *   tailwind.css           Tailwind 4 @theme exposing tokens as utilities
 *   tailwind-preset.js     the same for Tailwind 3
 *   fonts/<family>.css     self-hosted variable fonts
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import browserslist from "browserslist";
import { browserslistToTargets, bundle, transform } from "lightningcss";
import { BREAKPOINTS, SEMANTIC_COLORS } from "../packages/styles/src/tokens/definitions.ts";
import { COMPONENTS_DIR, componentSlugs, SRC_DIR, STYLES_DIR } from "./lib.ts";

const DIST = join(STYLES_DIR, "dist");
/** Browsers with native light-dark(), cascade layers and oklch(). */
const TARGETS = browserslistToTargets(
  browserslist(["chrome >= 123", "edge >= 123", "firefox >= 120", "safari >= 17.5"]),
);
const FONTS = [
  {
    file: "inter-tight",
    pkg: "@fontsource-variable/inter-tight",
    sheets: ["wght.css", "wght-italic.css"],
  },
  { file: "inter", pkg: "@fontsource-variable/inter", sheets: ["wght.css", "wght-italic.css"] },
  { file: "jetbrains-mono", pkg: "@fontsource-variable/jetbrains-mono", sheets: ["wght.css"] },
];

function write(relativePath: string, content: string | Uint8Array): void {
  const target = join(DIST, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function minify(filename: string, css: string): Uint8Array {
  return transform({ filename, code: Buffer.from(css), minify: true, targets: TARGETS }).code;
}

// Layered and unlayered bundles from the same generated entry.
function bundleSheet(entryFile: string, outName: string): void {
  const entry = join(SRC_DIR, entryFile);
  write(`${outName}.css`, bundle({ filename: entry, minify: true, targets: TARGETS }).code);

  const unlayeredEntry = join(SRC_DIR, `${outName}.unlayered.tmp.css`);
  const unlayeredSource = readFileSync(entry, "utf8")
    .replace(/^@layer [^;]+;\n/m, "")
    .replace(/ layer\([^)]+\);/g, ";");
  writeFileSync(unlayeredEntry, unlayeredSource);
  try {
    write(
      `${outName}.unlayered.css`,
      bundle({ filename: unlayeredEntry, minify: true, targets: TARGETS }).code,
    );
  } finally {
    // The temporary entry must sit beside the real one so relative imports resolve.
    rmSync(unlayeredEntry);
  }
}
bundleSheet("styles.generated.css", "styles");
bundleSheet("charts.generated.css", "charts");
bundleSheet("marketing.generated.css", "marketing");

for (const slug of componentSlugs()) {
  const css = readFileSync(join(COMPONENTS_DIR, slug, `${slug}.css`), "utf8");
  write(`css/${slug}.css`, minify(`${slug}.css`, `@layer jp.components {\n${css}\n}`));
}

const tokensCss = readFileSync(join(SRC_DIR, "tokens/tokens.generated.css"), "utf8");
write("tokens.css", minify("tokens.css", tokensCss));
write("tokens.json", readFileSync(join(SRC_DIR, "tokens/tokens.generated.json")));
write(
  "compat/shadcn.css",
  minify("shadcn.css", readFileSync(join(SRC_DIR, "compat/shadcn.css"), "utf8")),
);

// Tailwind bridges: utilities such as bg-jp-surface, text-jp-fg-muted, rounded-jp-md.
const colorNames = Object.keys(SEMANTIC_COLORS);
const radii = ["sm", "md", "lg", "xl", "full"];
write(
  "tailwind.css",
  `/* Tailwind 4: @import "@jplimack/styles/tailwind.css" after tailwindcss. */
@theme inline {
${colorNames.map((name) => `  --color-jp-${name}: var(--jp-color-${name});`).join("\n")}
${radii.map((name) => `  --radius-jp-${name}: var(--jp-radius-${name});`).join("\n")}
  --font-jp-sans: var(--jp-font-sans);
  --font-jp-display: var(--jp-font-display);
  --font-jp-mono: var(--jp-font-mono);
}
`,
);
const preset = {
  theme: {
    extend: {
      colors: {
        jp: Object.fromEntries(colorNames.map((name) => [name, `var(--jp-color-${name})`])),
      },
      borderRadius: Object.fromEntries(
        radii.map((name) => [`jp-${name}`, `var(--jp-radius-${name})`]),
      ),
      fontFamily: {
        "jp-sans": "var(--jp-font-sans)",
        "jp-display": "var(--jp-font-display)",
        "jp-mono": "var(--jp-font-mono)",
      },
      screens: Object.fromEntries(
        Object.entries(BREAKPOINTS).map(([name, width]) => [`jp-${name}`, width]),
      ),
    },
  },
};
write(
  "tailwind-preset.js",
  `/* Tailwind 3: import jpPreset from "@jplimack/styles/tailwind"; presets: [jpPreset] */\nexport default ${JSON.stringify(preset, null, 2)};\n`,
);
write(
  "tailwind-preset.d.ts",
  "declare const preset: { theme: { extend: Record<string, unknown> } };\nexport default preset;\n",
);

// Fonts: copy the upstream @font-face rules and only the files they reference.
const require = createRequire(join(STYLES_DIR, "package.json"));
for (const font of FONTS) {
  const packageDir = dirname(require.resolve(`${font.pkg}/package.json`));
  const css = font.sheets.map((sheet) => readFileSync(join(packageDir, sheet), "utf8")).join("\n");
  for (const match of css.matchAll(/url\(\.\/files\/([^)]+)\)/g)) {
    const file = match[1] ?? "";
    mkdirSync(join(DIST, "fonts/files"), { recursive: true });
    copyFileSync(join(packageDir, "files", file), join(DIST, "fonts/files", file));
  }
  write(`fonts/${font.file}.css`, css);
}

console.log("css: built stylesheets into packages/styles/dist");
