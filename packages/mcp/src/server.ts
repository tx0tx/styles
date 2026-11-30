import { createTheme, type ThemeOptions } from "@jplimack/styles/create-theme";
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { StylesData } from "./data.ts";
import {
  formatBrand,
  formatComponent,
  formatComponentList,
  formatRecipe,
  formatRecipeList,
  formatToken,
  formatVoice,
} from "./format.ts";
import { setupGuide } from "./setup-guide.ts";
import { validateUsage } from "./validate.ts";

const SERVER_NAME = "jplimack-styles";
const MAX_TOKENS_LISTED = 80;
const MAX_NAME_LENGTH = 100;
const MAX_QUERY_LENGTH = 200;
const MAX_CSS_VALUE_LENGTH = 200;
const MAX_TOKEN_OVERRIDES = 100;
const MAX_CODE_LENGTH = 100_000;
/** A hex colour, the only override form the contrast check can score. */
const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/**
 * A CSS value that is written into a declaration and a markdown code fence,
 * so it may not contain anything that could end either.
 */
const cssValue = z
  .string()
  .min(1)
  .max(MAX_CSS_VALUE_LENGTH)
  .regex(/^(?!.*\/\*)[^;{}<>\\`]+$/, "must be a single CSS value");
const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

function text(content: string) {
  return { content: [{ type: "text" as const, text: content }] };
}

function failure(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

/** Builds the MCP server over the given library data. */
export function createStylesServer(data: StylesData, version: string): McpServer {
  const { manifest, tokens, brand } = data;
  const server = new McpServer(
    { name: SERVER_NAME, version },
    {
      instructions:
        "Reference for the @jplimack/styles React design system. For a whole page, start from styles_list_recipes. Before writing UI: call styles_get_setup_guide once per project, styles_list_components to find components, and styles_get_component for exact props and examples. Use var(--jp-*) tokens for every colour, space, radius and font. Call styles_get_voice before writing interface copy.",
    },
  );

  const findComponent = (name: string) => {
    const needle = name.trim().toLowerCase();
    return manifest.components.find(
      (component) =>
        component.name.toLowerCase() === needle ||
        component.slug === needle ||
        component.partDocs.some((part) => part.name.toLowerCase() === needle),
    );
  };
  const findRecipe = (name: string) => {
    const needle = name.trim().toLowerCase();
    return manifest.recipes.find(
      (recipe) => recipe.slug === needle || recipe.title.toLowerCase() === needle,
    );
  };
  const categories = [...new Set(manifest.components.map((component) => component.category))];
  const tokenGroups = [...new Set(tokens.map((token) => token.group))];

  server.registerTool(
    "styles_list_components",
    {
      title: "List components",
      description: `List every component with a one-line description. Optionally filter by category (${categories.join(", ")}).`,
      inputSchema: {
        category: z.string().max(MAX_NAME_LENGTH).optional().describe("Category to filter by"),
      },
      annotations: READ_ONLY,
    },
    async ({ category }) => {
      const wanted = category?.trim().toLowerCase();
      if (wanted && !categories.some((known) => known === wanted)) {
        return failure(`No category "${category}". Categories: ${categories.join(", ")}.`);
      }
      return text(
        formatComponentList(
          manifest.components.filter((component) => !wanted || component.category === wanted),
        ),
      );
    },
  );

  server.registerTool(
    "styles_search_components",
    {
      title: "Search components",
      description:
        "Find components by what they do, e.g. 'confirm before deleting' or 'status label'.",
      inputSchema: {
        query: z.string().min(1).max(MAX_QUERY_LENGTH).describe("Words describing the need"),
      },
      annotations: READ_ONLY,
    },
    async ({ query }) => {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      const scored = manifest.components
        .map((component) => {
          const haystack = [
            component.name,
            component.category,
            component.description,
            ...(component.usage?.do ?? []),
            ...component.partDocs.map((part) => part.name),
          ]
            .join(" ")
            .toLowerCase();
          return { component, score: words.filter((word) => haystack.includes(word)).length };
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score);
      return text(formatComponentList(scored.map(({ component }) => component)));
    },
  );

  server.registerTool(
    "styles_get_component",
    {
      title: "Get component reference",
      description:
        "Full reference for one component: import, every prop with type and default, runnable examples, accessibility requirements and usage guidance.",
      inputSchema: {
        name: z
          .string()
          .min(1)
          .max(MAX_NAME_LENGTH)
          .describe("Component or part name, e.g. Button or DialogContent"),
      },
      annotations: READ_ONLY,
    },
    async ({ name }) => {
      const component = findComponent(name);
      return component
        ? text(formatComponent(component))
        : failure(
            `No component named "${name}". Available: ${manifest.components.map((c) => c.name).join(", ")}.`,
          );
    },
  );

  server.registerTool(
    "styles_list_recipes",
    {
      title: "List page recipes",
      description:
        "List page recipes: whole pages (dashboard, settings, landing page and more) built only from library components. Start a new page from the closest one.",
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => text(formatRecipeList(manifest.recipes)),
  );

  server.registerTool(
    "styles_get_recipe",
    {
      title: "Get page recipe",
      description: "Full source of one page recipe, with the components it uses.",
      inputSchema: {
        name: z
          .string()
          .min(1)
          .max(MAX_NAME_LENGTH)
          .describe("Recipe slug or title, e.g. settings"),
      },
      annotations: READ_ONLY,
    },
    async ({ name }) => {
      const recipe = findRecipe(name);
      return recipe
        ? text(formatRecipe(recipe))
        : failure(
            `No recipe named "${name}". Available: ${manifest.recipes.map((r) => r.slug).join(", ")}.`,
          );
    },
  );

  server.registerTool(
    "styles_list_tokens",
    {
      title: "List design tokens",
      description: `List design tokens (CSS custom properties). Filter by group (${tokenGroups.join(", ")}) or search text. Semantic tokens are the ones to use in app code.`,
      inputSchema: {
        group: z
          .string()
          .max(MAX_NAME_LENGTH)
          .optional()
          .describe("Token group, e.g. color, space, type, radius"),
        query: z
          .string()
          .max(MAX_QUERY_LENGTH)
          .optional()
          .describe("Text to match in the token name or description"),
        tier: z
          .enum(["primitive", "semantic"])
          .optional()
          .describe("Defaults to semantic unless a group or query is given"),
      },
      annotations: READ_ONLY,
    },
    async ({ group, query, tier }) => {
      const needle = query?.toLowerCase();
      const wantedGroup = group?.trim().toLowerCase();
      const inGroup = (candidate: string) =>
        candidate === wantedGroup || candidate.startsWith(`${wantedGroup}-`);
      if (wantedGroup && !tokenGroups.some(inGroup)) {
        return failure(`No token group "${group}". Groups: ${tokenGroups.join(", ")}.`);
      }
      const effectiveTier = tier ?? (wantedGroup || needle ? undefined : "semantic");
      const matches = tokens.filter(
        (token) =>
          (!wantedGroup || inGroup(token.group)) &&
          (!effectiveTier || token.tier === effectiveTier) &&
          (!needle ||
            token.name.includes(needle) ||
            token.description.toLowerCase().includes(needle)),
      );
      if (matches.length === 0) return text("No tokens match.");
      const shown = matches.slice(0, MAX_TOKENS_LISTED).map(formatToken).join("\n");
      const more =
        matches.length > MAX_TOKENS_LISTED
          ? `\n\n${matches.length - MAX_TOKENS_LISTED} more not shown; narrow with group or query.`
          : "";
      return text(shown + more);
    },
  );

  server.registerTool(
    "styles_get_token",
    {
      title: "Get one design token",
      description: "Value, purpose and resolved light/dark colours of one token.",
      inputSchema: {
        name: z
          .string()
          .min(1)
          .max(MAX_NAME_LENGTH)
          .describe("Token name, with or without the --jp- prefix"),
      },
      annotations: READ_ONLY,
    },
    async ({ name }) => {
      const bare = name
        .trim()
        .replace(/^var\(/, "")
        .replace(/\)$/, "")
        .replace(/^--jp-/, "");
      const token = tokens.find((candidate) => candidate.name === bare);
      return token
        ? text(formatToken(token))
        : failure(`No token named "${name}". Use styles_list_tokens to browse.`);
    },
  );

  server.registerTool(
    "styles_create_theme",
    {
      title: "Create a theme",
      description:
        "Generate a brand theme from a few seeds. Returns CSS to paste, the equivalent createTheme() call and any WCAG AA contrast failures.",
      inputSchema: {
        name: z
          .string()
          .max(MAX_NAME_LENGTH)
          .regex(/^[a-z][a-z0-9-]*$/)
          .describe("Lowercase theme name, e.g. acme"),
        accentHue: z
          .number()
          .min(0)
          .max(360)
          .optional()
          .describe(
            "Accent hue angle in OKLCH: 25 red, 75 amber, 150 green, 195 cyan (default), 230 blue, 300 purple. The accent colours selection and the focus ring; the primary button is ink unless color-accent is overridden.",
          ),
        accentChroma: z
          .number()
          .min(0)
          .max(1.3)
          .optional()
          .describe("Accent colour intensity; 0.8 is the default"),
        neutralHue: z.number().min(0).max(360).optional().describe("Hue the greys are tinted with"),
        neutralChroma: z
          .number()
          .min(0)
          .max(3)
          .optional()
          .describe("How strongly greys are tinted; 1 is the default warm tint, 0 is pure grey"),
        radius: cssValue
          .optional()
          .describe("Base corner radius, e.g. 0.25rem (sharp) or 1rem (soft)"),
        density: z
          .number()
          .min(0.7)
          .max(1.3)
          .optional()
          .describe("Control height multiplier; 0.8 is the default, 1 the roomier classic size"),
        fontSans: cssValue.optional().describe("CSS font-family stack for interface text"),
        tokens: z
          .record(z.string().max(MAX_NAME_LENGTH), cssValue)
          .refine((overrides) => Object.keys(overrides).length <= MAX_TOKEN_OVERRIDES, {
            message: `at most ${MAX_TOKEN_OVERRIDES} overrides`,
          })
          .optional()
          .describe(
            'Explicit token overrides, e.g. { "color-accent": "#0a7d4f" }. Hex colours, light-dark() pairs, colour aliases and ramp references are contrast-checked.',
          ),
      },
      annotations: READ_ONLY,
    },
    async (input) => {
      const accent = {
        ...(input.accentHue !== undefined && { hue: input.accentHue }),
        ...(input.accentChroma !== undefined && { chroma: input.accentChroma }),
      };
      const neutral = {
        ...(input.neutralHue !== undefined && { hue: input.neutralHue }),
        ...(input.neutralChroma !== undefined && { chroma: input.neutralChroma }),
      };
      const unknown = Object.keys(input.tokens ?? {}).filter(
        (name) => !tokens.some((token) => token.name === name),
      );
      if (unknown.length > 0)
        return failure(`Unknown tokens: ${unknown.join(", ")}. Use styles_list_tokens to browse.`);
      const options: ThemeOptions = {
        name: input.name,
        ...((Object.keys(accent).length > 0 || Object.keys(neutral).length > 0) && {
          hues: {
            ...(Object.keys(accent).length > 0 && { accent }),
            ...(Object.keys(neutral).length > 0 && { neutral }),
          },
        }),
        ...(input.radius !== undefined && { radius: input.radius }),
        ...(input.density !== undefined && { density: input.density }),
        ...(input.fontSans !== undefined && { fonts: { sans: input.fontSans } }),
        ...(input.tokens && { tokens: input.tokens as NonNullable<ThemeOptions["tokens"]> }),
      };
      const theme = createTheme(options);
      const issues = theme.contrastIssues;
      const unscored = Object.entries(input.tokens ?? {})
        .filter(([name, value]) => name.startsWith("color-") && !HEX_COLOR.test(value))
        .map(([name]) => name);
      const contrast = [
        issues.length === 0
          ? "Contrast: every scored text/background pair passes WCAG AA in light and dark."
          : `Contrast failures (fix before shipping):\n${issues
              .map(
                (issue) =>
                  `- ${issue.foreground} on ${issue.background} (${issue.scheme}): ${issue.ratio.toFixed(2)}:1, needs ${issue.required}:1`,
              )
              .join("\n")}`,
        ...(unscored.length > 0
          ? [
              `Not contrast-checked (only hex colours can be scored): ${unscored.join(", ")}. Check these by hand.`,
            ]
          : []),
      ].join("\n\n");
      return text(
        [
          `Apply with \`<html className="${theme.className}">\` and this CSS:`,
          `\`\`\`css\n${theme.css}\`\`\``,
          "Or in TypeScript:",
          `\`\`\`ts\nimport { createTheme } from "@jplimack/styles";\n\nexport const theme = createTheme(${JSON.stringify(options, null, 2)});\n\`\`\``,
          contrast,
        ].join("\n\n"),
      );
    },
  );

  server.registerTool(
    "styles_get_setup_guide",
    {
      title: "Get setup guide",
      description:
        "How to install the library in an app: registry auth, stylesheet imports for the app's Tailwind version, theme provider and theming.",
      inputSchema: {
        tailwind: z.enum(["none", "3", "4"]).describe("The app's Tailwind major version, or none"),
        shadcn: z
          .boolean()
          .optional()
          .describe("True if the app already defines shadcn/ui CSS variables"),
      },
      annotations: READ_ONLY,
    },
    async ({ tailwind, shadcn }) => text(setupGuide(tailwind, shadcn ?? false)),
  );

  server.registerTool(
    "styles_get_brand",
    {
      title: "Get brand guidelines",
      description: `Brand guidelines for ${brand.name}: logo usage, colour roles, typography and imagery rules.`,
      inputSchema: {
        section: z
          .enum(["all", "overview", "logo", "colour", "typography", "guidelines"])
          .optional(),
      },
      annotations: READ_ONLY,
    },
    async ({ section }) => text(formatBrand(brand, section ?? "all")),
  );

  server.registerTool(
    "styles_get_voice",
    {
      title: "Get voice and tone",
      description:
        "How to write interface copy for this brand: principles with examples, and words to prefer or avoid.",
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => text(formatVoice(brand)),
  );

  server.registerTool(
    "styles_validate_usage",
    {
      title: "Validate component usage",
      description:
        "Check JSX that uses library components for unknown props, invalid values and missing required props. Run it on generated UI before presenting it.",
      inputSchema: {
        code: z.string().min(1).max(MAX_CODE_LENGTH).describe("TSX source to check"),
      },
      annotations: READ_ONLY,
    },
    async ({ code }) => {
      const { checked, unparsed, issues } = validateUsage(manifest, code);
      const skipped =
        unparsed.length > 0
          ? `\n\nCould not read these tags, so they were not checked: ${unparsed.join(", ")}.`
          : "";
      if (checked.length === 0 && unparsed.length === 0) {
        return text("No library components found in this code.");
      }
      if (issues.length === 0) {
        return text(
          (checked.length > 0 ? `No problems found in: ${checked.join(", ")}.` : "") + skipped,
        );
      }
      return text(
        issues.map((issue) => `- <${issue.component}>: ${issue.message}`).join("\n") + skipped,
      );
    },
  );

  server.registerResource(
    "component",
    new ResourceTemplate("styles://components/{name}", {
      list: async () => ({
        resources: manifest.components.map((component) => ({
          uri: `styles://components/${component.slug}`,
          name: component.name,
          description: component.description,
          mimeType: "text/markdown",
        })),
      }),
    }),
    { title: "Component reference", mimeType: "text/markdown" },
    async (uri, { name }) => {
      const component = findComponent(String(name));
      if (!component) throw new Error(`no component named "${String(name)}"`);
      return {
        contents: [{ uri: uri.href, mimeType: "text/markdown", text: formatComponent(component) }],
      };
    },
  );

  server.registerResource(
    "tokens",
    "styles://tokens",
    { title: "All design tokens", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(tokens) }],
    }),
  );

  server.registerResource(
    "brand",
    "styles://brand",
    { title: `${brand.name} brand guidelines`, mimeType: "text/markdown" },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "text/markdown",
          text: `${formatBrand(brand, "all")}\n\n${formatVoice(brand)}`,
        },
      ],
    }),
  );

  server.registerPrompt(
    "build_page",
    {
      title: "Build a page with the design system",
      description: "Plan and write a page using only library components and tokens.",
      argsSchema: {
        goal: z.string().describe("What the page is for, e.g. 'team settings with member list'"),
      },
    },
    ({ goal }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Build this page with @jplimack/styles: ${goal}\n\n1. Call styles_list_recipes; if one is close to the goal, call styles_get_recipe and start from it.\n2. Call styles_list_components and pick the components that fit.\n3. Call styles_get_component for each one and follow its props, examples and accessibility notes exactly.\n4. Use var(--jp-*) tokens for all colours, spacing, radii and fonts; never hard-code values.\n5. Call styles_get_voice and write the copy to match.\n6. Call styles_validate_usage on the finished TSX and fix every issue it reports.`,
          },
        },
      ],
    }),
  );

  return server;
}
