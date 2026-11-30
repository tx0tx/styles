/**
 * Builds packages/styles/llms.generated.txt: a plain-text index of every
 * component with its import, and of the semantic tokens, for agents without MCP.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CATEGORIES,
  type ComponentDoc,
  type Manifest,
  type TokenRecord,
} from "../packages/styles/src/internal/define.ts";
import { SRC_DIR, STYLES_DIR } from "./lib.ts";

const manifest = JSON.parse(
  readFileSync(join(STYLES_DIR, "manifest.generated.json"), "utf8"),
) as Manifest;
const tokens = JSON.parse(
  readFileSync(join(SRC_DIR, "tokens/tokens.generated.json"), "utf8"),
) as TokenRecord[];
const semanticTokens = tokens.filter((token) => token.tier === "semantic");

function categoryLabel(category: string): string {
  const words = category.replace("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function componentLine(component: ComponentDoc): string {
  const required = [
    ...new Set(
      component.partDocs.flatMap((part) =>
        part.props
          .filter((prop) => prop.required && prop.name !== "children")
          .map((prop) => prop.name),
      ),
    ),
  ];
  const suffix =
    required.length === 0 ? "" : `; Required: ${required.map((name) => `\`${name}\``).join(", ")}`;
  return `- **${component.name}**: ${component.description} \`${component.import}\`${suffix}`;
}

function tokenLine(token: TokenRecord): string {
  return token.description
    ? `- \`${token.cssVar}\`: ${token.description}`
    : `- \`${token.cssVar}\``;
}

const categorySections = CATEGORIES.flatMap((category) => {
  const components = manifest.components.filter((component) => component.category === category);
  if (components.length === 0) return [];
  return [[`### ${categoryLabel(category)}`, ...components.map(componentLine)].join("\n")];
});

const tokenGroups = [...new Set(semanticTokens.map((token) => token.group))];
const tokenSections = tokenGroups.map((group) =>
  [`### ${group}`, ...semanticTokens.filter((token) => token.group === group).map(tokenLine)].join(
    "\n",
  ),
);

const document = [
  "# @jplimack/styles",
  '> Themeable React components and design tokens. Import components from "@jplimack/styles", load "@jplimack/styles/styles.css" once (plus "@jplimack/styles/charts.css" for charts and "@jplimack/styles/marketing.css" for marketing sections), and use var(--jp-*) tokens for every colour, space, radius and font. Never hard-code a colour.',
  'Exact props and runnable examples for every component are in "@jplimack/styles/manifest.json". The MCP server "@jplimack/styles-mcp" (binary jp-styles-mcp) serves the same data and can validate JSX with styles_validate_usage.',
  "## Components",
  ...categorySections,
  "## Tokens",
  ...tokenSections,
].join("\n\n");

writeFileSync(join(STYLES_DIR, "llms.generated.txt"), `${document}\n`);
console.log(
  `llms.txt: ${manifest.components.length} components, ${semanticTokens.length} tokens, ${Buffer.byteLength(document)} bytes`,
);
