import type { BrandData, ComponentDoc, PartDoc, RecipeDoc, TokenRecord } from "@jplimack/styles";
import { PACKAGE_NAME } from "./guide.ts";

const MAIN_STYLESHEET = `${PACKAGE_NAME}/styles.css`;

/** The "Styles:" line: the main sheet, plus the extra sheet a chart or marketing component needs. */
function stylesLine(component: ComponentDoc): string {
  const alone = `or \`${component.css}\` for this component alone.`;
  if (component.stylesheet === MAIN_STYLESHEET) {
    return `Styles: import \`${MAIN_STYLESHEET}\` once in the app, ${alone}`;
  }
  const name = component.stylesheet.slice(`${PACKAGE_NAME}/`.length, -".css".length);
  return `Styles: import \`${MAIN_STYLESHEET}\` and \`${component.stylesheet}\` once in the app (on Tailwind 3 use \`styles.unlayered.css\` and \`${name}.unlayered.css\`), ${alone}`;
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, "\\|");
}

function propsTable(part: PartDoc): string {
  const native = part.element ? `Also accepts every \`<${part.element}>\` attribute.` : "";
  if (part.props.length === 0) return `### ${part.name}\n\nNo props of its own. ${native}`.trim();
  const rows = part.props.map(
    (prop) =>
      `| \`${prop.name}\`${prop.required ? " (required)" : ""} | \`${escapeCell(prop.type)}\` | ${prop.default ? `\`${escapeCell(prop.default)}\`` : "–"} | ${escapeCell(prop.description)} |`,
  );
  return [
    `### ${part.name}`,
    "",
    ...(native ? [native, ""] : []),
    "| Prop | Type | Default | Description |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
}

function bullets(items: string[] | undefined): string {
  return (items ?? []).map((item) => `- ${item}`).join("\n");
}

/** A complete reference for one component, written for an agent about to use it. */
export function formatComponent(component: ComponentDoc): string {
  const sections = [
    `# ${component.name}`,
    component.description,
    `Category: ${component.category}`,
    `\`\`\`tsx\n${component.import}\n\`\`\``,
    stylesLine(component),
    "## Props",
    ...component.partDocs.map(propsTable),
    "## Examples",
    ...component.examples.map(
      (example) => `### ${example.title}\n\n\`\`\`tsx\n${example.code.trimEnd()}\n\`\`\``,
    ),
    "## Accessibility",
    bullets(component.a11y),
  ];
  if (component.usage?.do?.length) sections.push("## Do", bullets(component.usage.do));
  if (component.usage?.dont?.length) sections.push("## Don't", bullets(component.usage.dont));
  if (component.cssVars) {
    sections.push(
      "## CSS variables",
      Object.entries(component.cssVars)
        .map(([name, purpose]) => `- \`${name}\`: ${purpose}`)
        .join("\n"),
    );
  }
  if (component.related?.length) sections.push(`Related: ${component.related.join(", ")}`);
  return sections.join("\n\n");
}

export function formatComponentList(components: ComponentDoc[]): string {
  if (components.length === 0) return "No components match.";
  return components
    .map((component) => `- **${component.name}** (${component.category}): ${component.description}`)
    .join("\n");
}

export function formatRecipe(recipe: RecipeDoc): string {
  return [
    `# ${recipe.title}`,
    recipe.description,
    `Components: ${recipe.components.join(", ")}`,
    "Read each component with styles_get_component before changing its props.",
    `\`\`\`tsx\n${recipe.code.trimEnd()}\n\`\`\``,
    'In a Next.js App Router app, put "use client"; at the top of the file that holds this page, because it uses interactive components.',
    "Replace the sample copy and data with the app's own, then run styles_validate_usage on the result and fix every issue.",
  ].join("\n\n");
}

export function formatRecipeList(recipes: RecipeDoc[]): string {
  if (recipes.length === 0) return "No recipes yet.";
  return recipes
    .map((recipe) => `- **${recipe.title}** (\`${recipe.slug}\`): ${recipe.description}`)
    .join("\n");
}

export function formatToken(token: TokenRecord): string {
  const resolved = token.resolved
    ? ` Light ${token.resolved.light}, dark ${token.resolved.dark}.`
    : "";
  return `- \`${token.cssVar}\` (${token.tier}, ${token.group}): ${token.description}${resolved} Value: \`${token.value}\``;
}

type BrandSection = "overview" | "logo" | "colour" | "typography" | "guidelines";

export function formatBrand(brand: BrandData, section: BrandSection | "all"): string {
  const parts: Record<BrandSection, string> = {
    overview: [
      `# ${brand.name}`,
      `_${brand.tagline}_`,
      brand.story,
      "## Values",
      brand.values.map((value) => `- **${value.title}**: ${value.description}`).join("\n"),
    ].join("\n\n"),
    logo: [
      "## Logo",
      `Render it with \`<Logo variant="${brand.logos[0]?.variant ?? "primary"}" />\` from \`@jplimack/styles\`; it follows the theme. Variants: ${brand.logos.map((logo) => `"${logo.variant}"`).join(", ")}.`,
      brand.logos
        .map(
          (logo) =>
            `- **${logo.label}** (\`variant="${logo.variant}"\`, minimum width ${logo.minWidth}px): ${logo.usage}`,
        )
        .join("\n"),
      `Clear space: ${brand.logoRules.clearSpace}`,
      "Never:",
      bullets(brand.logoRules.misuse),
    ].join("\n\n"),
    colour: [
      "## Colour",
      "Use the tokens, never the raw values, so light, dark and custom themes keep working.",
      brand.colors
        .map((color) => `- **${color.name}** \`var(--jp-${color.token})\`: ${color.usage}`)
        .join("\n"),
    ].join("\n\n"),
    typography: [
      "## Typography",
      brand.typography
        .map(
          (face) => `- **${face.role}**: ${face.name}, \`var(--jp-${face.token})\`. ${face.usage}`,
        )
        .join("\n"),
    ].join("\n\n"),
    guidelines: [
      "## Iconography",
      bullets(brand.iconography),
      "## Imagery",
      bullets(brand.imagery),
      "## Motion",
      bullets(brand.motion),
      ...(brand.layout && brand.layout.length > 0
        ? ["## Layout and spacing", bullets(brand.layout)]
        : []),
    ].join("\n\n"),
  };
  const notice = brand.placeholder
    ? "> Note: this brand's logo artwork and copy are placeholders until final assets are supplied.\n\n"
    : "";
  const body = section === "all" ? Object.values(parts).join("\n\n") : parts[section];
  return notice + body;
}

export function formatVoice(brand: BrandData): string {
  return [
    `# ${brand.name} voice and tone`,
    brand.voice.summary,
    ...brand.voice.principles.map(
      (principle) =>
        `## ${principle.title}\n\n${principle.description}\n\n- Write: "${principle.do}"\n- Not: "${principle.dont}"`,
    ),
    "## Vocabulary",
    `- Prefer: ${brand.voice.vocabulary.prefer.join(", ")}`,
    `- Avoid: ${brand.voice.vocabulary.avoid.join(", ")}`,
  ].join("\n\n");
}
