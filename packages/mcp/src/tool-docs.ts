/**
 * Documentation for what the MCP server exposes. `tool-docs.test.ts` compares these lists with
 * what `createStylesServer` registers, so the docs page cannot list a tool that does not exist
 * or miss one that does.
 */

export interface ToolDoc {
  name: string;
  /** What the tool is for, in one sentence. */
  purpose: string;
  /** What a developer would type to their agent to make it call the tool. */
  examplePrompt: string;
}

export interface ResourceDoc {
  /** A URI, or a URI template when it contains `{...}`. */
  uri: string;
  purpose: string;
}

export interface PromptDoc {
  name: string;
  purpose: string;
  argument: string;
  argumentDescription: string;
}

export const TOOL_DOCS: readonly ToolDoc[] = [
  {
    name: "styles_list_components",
    purpose: "Lists every component with a one-line description, optionally by category.",
    examplePrompt: "Which form components does @jplimack/styles have?",
  },
  {
    name: "styles_search_components",
    purpose: "Finds components by what they do rather than by name.",
    examplePrompt: "Find the component for a confirmation modal before a destructive action.",
  },
  {
    name: "styles_get_component",
    purpose:
      "Returns one component's exact props, working examples and accessibility notes. Accepts a part name such as DialogContent.",
    examplePrompt: "Show me the props and examples for the Select component.",
  },
  {
    name: "styles_list_recipes",
    purpose: "Lists the page recipes: complete pages composed only of library components.",
    examplePrompt: "Which page recipes does @jplimack/styles have?",
  },
  {
    name: "styles_get_recipe",
    purpose: "Returns one recipe's source and the components it uses, ready to adapt.",
    examplePrompt: "Start our settings page from the library's settings recipe.",
  },
  {
    name: "styles_list_tokens",
    purpose: "Lists design tokens (CSS custom properties), filtered by group, tier or text.",
    examplePrompt: "List the semantic colour tokens I can use for text and borders.",
  },
  {
    name: "styles_get_token",
    purpose: "Returns one token's value, purpose and resolved light and dark colours.",
    examplePrompt: "What does --jp-color-accent resolve to in light and dark?",
  },
  {
    name: "styles_create_theme",
    purpose:
      "Generates a theme (CSS and a createTheme call) from brand seeds, with a contrast report.",
    examplePrompt:
      "Create a theme called acme with a green accent around hue 150 and 0.75rem corners, and check contrast.",
  },
  {
    name: "styles_get_setup_guide",
    purpose:
      "Returns install and stylesheet setup for the app's Tailwind version, with the theme provider and theming.",
    examplePrompt: "Set up @jplimack/styles in this Next.js app. It uses Tailwind 4.",
  },
  {
    name: "styles_get_brand",
    purpose: "Returns brand guidelines: logo usage, colour roles, typography and imagery rules.",
    examplePrompt: "How should the logo be used on a dark background?",
  },
  {
    name: "styles_get_voice",
    purpose: "Returns voice and tone principles with examples, and words to prefer or avoid.",
    examplePrompt: "Write the empty-state copy for the invoices page in our brand voice.",
  },
  {
    name: "styles_validate_usage",
    purpose: "Checks JSX for unknown props, invalid values and missing required props.",
    examplePrompt: "Validate the component usage in src/settings.tsx against the library.",
  },
];

export const RESOURCE_DOCS: readonly ResourceDoc[] = [
  {
    uri: "styles://components/{name}",
    purpose: "The same reference as styles_get_component, one resource per component.",
  },
  { uri: "styles://tokens", purpose: "Every design token as JSON." },
  { uri: "styles://brand", purpose: "Brand guidelines and voice as markdown." },
];

export const PROMPT_DOCS: readonly PromptDoc[] = [
  {
    name: "build_page",
    purpose:
      "Walks the agent through picking components, reading their references, using tokens, writing copy and validating the result.",
    argument: "goal",
    argumentDescription: "what the page is for, for example team settings with a member list.",
  },
];

/** Prompts a developer can paste to see the server do real work. */
export const TRY_IT_PROMPTS: readonly string[] = [
  "Use the build_page prompt from the jplimack-styles server: a billing settings page with the current plan, a payment method form and an invoice history placeholder.",
  "Add a delete-project confirmation to src/projects/actions.tsx using the library's AlertDialog and a success Toast. Read the component references first, then run styles_validate_usage on what you wrote.",
  "Create a theme for our brand (accent hue 262, 0.25rem corners), tell me which colour pairs fail contrast, and apply it to the app root.",
];
