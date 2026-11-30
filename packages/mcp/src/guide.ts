/**
 * The setup documentation, as data. The `styles_get_setup_guide` MCP tool renders it as
 * markdown and the gallery renders it as pages, so the instructions are written once.
 * Snippets for stylesheet wiring and the root layout mirror `fixtures/`, which CI builds;
 * `guide.test.ts` fails when they drift.
 */

import { DEFAULT_HTTP_PORT, LOOPBACK_HOST, MCP_HTTP_PATH } from "./http-constants.ts";

export type TailwindSetup = "none" | "3" | "4";

export type GuideBlock =
  /** A paragraph. Inline `code` is written with backticks. */
  | { kind: "prose"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "code"; language: string; filename?: string; code: string };

export interface GuideSource {
  label: string;
  url: string;
}

export interface GuideSection {
  id: string;
  title: string;
  blocks: GuideBlock[];
  /** Official documentation the section's facts were checked against. */
  sources?: GuideSource[];
}

export const PACKAGE_NAME = "@jplimack/styles";
export const MCP_PACKAGE_NAME = "@jplimack/styles-mcp";
export const MCP_SERVER_NAME = "jplimack-styles";
export const MCP_BIN_NAME = "jp-styles-mcp";
export const REGISTRY_URL = "https://npm.pkg.github.com";

const prose = (text: string): GuideBlock => ({ kind: "prose", text });
const list = (...items: string[]): GuideBlock => ({ kind: "list", items });
const code = (language: string, source: string, filename?: string): GuideBlock => ({
  kind: "code",
  language,
  code: source,
  ...(filename ? { filename } : {}),
});

export const installSection: GuideSection = {
  id: "install",
  title: "Install",
  blocks: [
    prose(
      "The package is on GitHub Packages. Add the registry for the `@jplimack` scope to the app's `.npmrc`. The token is read from an environment variable, so nothing secret is committed:",
    ),
    code(
      "ini",
      `@jplimack:registry=${REGISTRY_URL}
//npm.pkg.github.com/:_authToken=\${NODE_AUTH_TOKEN}`,
      ".npmrc",
    ),
    prose(
      "`NODE_AUTH_TOKEN` is a GitHub personal access token (classic) with the `read:packages` scope. GitHub Packages does not accept fine-grained tokens. Never commit the token itself.",
    ),
    code("sh", `pnpm add ${PACKAGE_NAME}`),
  ],
  sources: [
    {
      label: "GitHub Docs: Working with the npm registry",
      url: "https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry",
    },
  ],
};

export const tokenSteps: GuideBlock[] = [
  list(
    "Open GitHub, then Settings, Developer settings, Personal access tokens, Tokens (classic).",
    "Choose Generate new token (classic), name it, and tick only `read:packages`.",
    "If the package lives in an organization with SAML single sign-on, authorize the token for that organization.",
    "Export it in your shell profile or CI secret store as `NODE_AUTH_TOKEN`.",
  ),
  code("sh", 'export NODE_AUTH_TOKEN="<your token>"', "~/.zshrc"),
];

export const packageManagerCommands: Array<{ manager: string; command: string }> = [
  { manager: "pnpm", command: `pnpm add ${PACKAGE_NAME}` },
  { manager: "npm", command: `npm install ${PACKAGE_NAME}` },
  { manager: "yarn", command: `yarn add ${PACKAGE_NAME}` },
];

export const stylesheetSections: Record<TailwindSetup, GuideSection> = {
  none: {
    id: "no-tailwind",
    title: "Load the styles (no Tailwind)",
    blocks: [
      prose(
        "Import the font and the library stylesheet from one global stylesheet. The library's CSS lives in cascade layers, so any style the app writes wins without `!important`.",
      ),
      code(
        "css",
        `@import "@jplimack/styles/fonts/inter-tight.css";
@import "@jplimack/styles/styles.css";`,
        "app/globals.css",
      ),
      code("ts", 'import "./globals.css";', "app/styles.ts"),
      prose(
        "`app/styles.ts` is imported once from the root layout. Any module that imports the stylesheet works; the fixtures use this file so the three setups share one layout.",
      ),
    ],
  },
  "4": {
    id: "tailwind-4",
    title: "Load the styles (Tailwind 4)",
    blocks: [
      prose(
        "Declare the layer order first. The library layer goes after Tailwind's reset and before its utilities, so the reset cannot undo component styles and utilities can still override them.",
      ),
      code(
        "css",
        `@layer theme, base, jp, components, utilities;
@import "tailwindcss";
@import "@jplimack/styles/fonts/inter-tight.css";
@import "@jplimack/styles/styles.css";
@import "@jplimack/styles/tailwind.css";`,
        "app/globals.css",
      ),
      code("ts", 'import "./globals.css";', "app/styles.ts"),
      prose(
        "`tailwind.css` adds utilities for the tokens: `bg-jp-surface`, `text-jp-fg-muted`, `border-jp-border`, `rounded-jp-md`, `font-jp-sans`.",
      ),
      code(
        "js",
        'export default { plugins: { "@tailwindcss/postcss": {} } };',
        "postcss.config.mjs",
      ),
    ],
  },
  "3": {
    id: "tailwind-3",
    title: "Load the styles (Tailwind 3)",
    blocks: [
      prose(
        "Tailwind 3's reset is not layered, so it would override layered library styles. Use the unlayered build and place it between Tailwind's reset and its utilities. Import order is cascade order, so split the Tailwind directives into two files and import everything from one module.",
      ),
      code("css", "@tailwind base;\n@tailwind components;", "app/tailwind-base.css"),
      code("css", "@tailwind utilities;", "app/globals.css"),
      code(
        "ts",
        `// Tailwind 3: import order is the cascade order. The library's unlayered build
// goes after Tailwind's reset and before its utilities.
import "./tailwind-base.css";
import "@jplimack/styles/fonts/inter-tight.css";
import "@jplimack/styles/styles.unlayered.css";
import "./globals.css";`,
        "app/styles.ts",
      ),
      prose(
        "To use the tokens as utilities (`bg-jp-surface`, `text-jp-fg-muted`, `rounded-jp-md`), add the preset to the Tailwind config.",
      ),
      code(
        "js",
        `import jpPreset from "@jplimack/styles/tailwind";

/** @type {import("tailwindcss").Config} */
export default { presets: [jpPreset], content: ["./app/**/*.{ts,tsx}"] };`,
        "tailwind.config.js",
      ),
      code(
        "js",
        "export default { plugins: { tailwindcss: {}, autoprefixer: {} } };",
        "postcss.config.mjs",
      ),
    ],
  },
};

export const shadcnSection: GuideSection = {
  id: "shadcn",
  title: "Existing shadcn/ui theme",
  blocks: [
    prose(
      "If the app already defines shadcn variables (`--background`, `--primary`, ...), import the bridge after the library styles and the components follow the app's current theme.",
    ),
    code(
      "css",
      `@import "@jplimack/styles/styles.css";
@import "@jplimack/styles/compat/shadcn.css";`,
      "app/globals.css",
    ),
    prose(
      "On Tailwind 3 import `@jplimack/styles/styles.unlayered.css` instead of `styles.css`. The bridge is not covered by a fixture app.",
    ),
  ],
};

export const nextLayoutSection: GuideSection = {
  id: "next-layout",
  title: "Light, dark and auto",
  blocks: [
    prose(
      "With nothing else, the UI follows the operating system. To let visitors choose and remember a mode, wrap the app in `ThemeProvider` and render `ThemeScript` in `<head>` so the saved choice applies before first paint. This is the root layout the fixtures build:",
    ),
    code(
      "tsx",
      `import "./styles";
import { ThemeProvider, ThemeScript } from "@jplimack/styles";
import type { ReactNode } from "react";

export const metadata = { title: "Styles fixture" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}`,
      "app/layout.tsx",
    ),
    prose(
      'Put `<ThemeToggle />` anywhere under the provider. To force a scheme on part of a page, set `data-theme="dark"` (or `"light"`) on that element.',
    ),
    code(
      "tsx",
      `import { ThemeToggle } from "@jplimack/styles";

export function Header() {
  return (
    <header>
      <ThemeToggle />
    </header>
  );
}`,
      "app/header.tsx",
    ),
  ],
};

export const viteSection: GuideSection = {
  id: "vite",
  title: "Vite and React",
  blocks: [
    prose(
      "Import the stylesheets once at the entry point and wrap the app in `ThemeProvider`. A plain Vite app has no server render, so there is no `ThemeScript`: a saved dark choice can flash light for one frame on load. Tailwind apps follow the same stylesheet order as above, in the app's CSS entry file.",
    ),
    code(
      "tsx",
      `import "@jplimack/styles/fonts/inter-tight.css";
import "@jplimack/styles/styles.css";
import { ThemeProvider } from "@jplimack/styles";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);`,
      "src/main.tsx",
    ),
  ],
};

export const perComponentCssSection: GuideSection = {
  id: "per-component-css",
  title: "Per-component CSS",
  blocks: [
    prose(
      "`styles.css` contains every component except charts and marketing sections, which ship in `charts.css` and `marketing.css`. To ship only what a page uses, declare the layer order, load the tokens, then import one sheet per component you render. Each sheet is already wrapped in the `jp.components` layer.",
    ),
    code(
      "css",
      `@layer jp.tokens, jp.base, jp.components, jp.utilities;
@import "@jplimack/styles/tokens.css" layer(jp.tokens);
@import "@jplimack/styles/css/button.css";
@import "@jplimack/styles/css/card.css";`,
      "app/globals.css",
    ),
    prose(
      "This skips the base styles that `styles.css` includes, so keep the app's own reset. The JavaScript is tree-shakeable already; only the CSS needs this step.",
    ),
    prose(
      "Marketing sections (`Hero`, `PricingTable`, `FeatureGrid` and the rest of that category) ship in `@jplimack/styles/marketing.css`: import it alongside `styles.css`, or use their per-component sheets.",
    ),
  ],
};

export const serverClientSection: GuideSection = {
  id: "server-client",
  title: "Server and client components",
  blocks: [
    prose(
      'The library marks the interactive parts with `"use client"` itself, so you can render `Card`, `Button`, `Dialog` and the rest from a server component, as the fixture page does. Two rules follow from how React works:',
    ),
    list(
      'A server component cannot pass event handlers or functions to a component. Anything with `onClick`, `onChange` or a render function belongs in a file that starts with `"use client"`.',
      "`ThemeProvider`, `StylesProvider`, `useTheme` and `useDefaults` use context, so they run on the client. `StylesProvider` defaults are not read by server-only components such as `Badge`, `Card`, `Input` and `Logo`.",
    ),
  ],
};

export const defaultLookSection: GuideSection = {
  id: "default-look",
  title: "The default look",
  blocks: [
    prose(
      "With no theme at all the library renders warm paper and ink, set in Inter Tight: an off-white page, dark brown-black text, compact controls with 6px corners, bold tight headings and small uppercase labels. The same look holds in dark mode, on a warm near-black.",
    ),
    list(
      "**Ink is the primary colour.** `color-accent` and its siblings (`-hover`, `-fg`, `-subtle`, `-subtle-fg`, `-text`) map to the neutral ramp, so the primary button, links and soft badges are ink on paper, not a hue.",
      '**The accent ramp is a signal colour.** It is a cyan-teal (hue 195, chroma 0.8) used for selection (`selected-fg` and `selected-indicator`: the current nav item, the active tab underline) and for the focus ring (`color-ring`). Nothing else is tinted by default, so colour keeps meaning "this is selected" or "this has focus".',
      "**Changing the accent hue still changes the theme.** `hues: { accent: { hue: 20 } }` recolours selection and the focus ring, and every pair is re-checked for contrast.",
    ),
    prose(
      "To make the primary button, links and soft tints take the accent colour instead, point the accent tokens at the accent ramp. Light and dark values use different steps so contrast holds in both:",
    ),
    code(
      "ts",
      `import { createTheme } from "@jplimack/styles";

export const coloured = createTheme({
  name: "coloured",
  hues: { accent: { hue: 262, chroma: 1 } },
  tokens: {
    "color-accent": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-500)" },
    "color-accent-hover": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-400)" },
    "color-accent-fg": { light: "var(--jp-neutral-0)", dark: "var(--jp-neutral-950)" },
    "color-accent-subtle": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent-subtle-fg": { light: "var(--jp-accent-800)", dark: "var(--jp-accent-200)" },
    "color-accent-text": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-bg": "var(--jp-color-accent-subtle)",
    "selected-fg": "var(--jp-color-accent-subtle-fg)",
    "selected-indicator": "var(--jp-color-accent)",
  },
});

// contrastIssues scores these references too: an empty array means every pair passes.
console.log(coloured.contrastIssues);`,
      "coloured-theme.ts",
    ),
    prose(
      "The `classic` preset (see Theme presets) is this recipe in a blue, with the cool neutrals and Inter the library used before the warm default.",
    ),
  ],
};

export const presetsSection: GuideSection = {
  id: "theme-presets",
  title: "Theme presets",
  blocks: [
    prose(
      "`@jplimack/styles/themes` ships ready-made themes as plain `createTheme` options: `classic`, `swiss`, `midnight`, `editorial`, `terminal`, `signal` and `studio`. The entry point imports no React and no optional peer, so it is safe in server code. `themePresets` lists each preset with a tagline, a rationale and the font packages it needs.",
    ),
    code(
      "ts",
      `import { createTheme } from "@jplimack/styles/create-theme";
import { swiss, themePresets } from "@jplimack/styles/themes";

// Use a preset as is, or spread it and change what you want.
export const theme = createTheme({ ...swiss, name: "acme", radius: "0.25rem" });

// The font packages to install and import: ["@fontsource-variable/inter-tight"]
console.log(themePresets.swiss.fontPackages);`,
      "theme.ts",
    ),
    prose(
      "Every preset states all of its values, so it keeps its look whatever the library's own defaults are. The gallery's theme picker starts from these presets and from the default.",
    ),
  ],
};

export const cssVariablesSection: GuideSection = {
  id: "css-variables",
  title: "Brand it",
  blocks: [
    prose(
      "Change the seeds and everything derived from them follows (call `styles_create_theme` to generate these). The accent hue recolours selection and the focus ring; the primary button stays ink unless you map `color-accent` to the accent ramp (see The default look).",
    ),
    code(
      "css",
      `:root {
  --jp-accent-hue: 150;
  --jp-radius: 0.75rem;
}`,
      "app/globals.css",
    ),
    prose(
      "To override a derived token directly, include `[data-theme]` in the selector so the override also holds inside scheme-scoped sections:",
    ),
    code(
      "css",
      `:root,
[data-theme] {
  --jp-color-accent: light-dark(#0a7d4f, #34d399);
}`,
      "app/globals.css",
    ),
  ],
};

export const scopedThemeSection: GuideSection = {
  id: "scoped-themes",
  title: "Scoped themes",
  blocks: [
    prose(
      "Variables set on any element apply to its subtree. Use a class to theme one region, such as a customer-branded panel, without touching the rest of the page.",
    ),
    code(
      "css",
      `.jp-theme-partner,
.jp-theme-partner :where([data-theme], .light, .dark) {
  --jp-accent-hue: 25;
  --jp-radius: 0.25rem;
}`,
      "app/partner.css",
    ),
    prose(
      "The class name must start with `jp-theme-`, and the second selector restates the values inside nested scheme scopes. `createTheme` writes both for you.",
    ),
    prose(
      "Popups and dialogs render in `document.body`, outside the scoped element. Give them a `container` inside the scope, or put the class on `<html>`.",
    ),
  ],
};

export const createThemeSection: GuideSection = {
  id: "create-theme",
  title: "createTheme and contrast checks",
  blocks: [
    prose(
      "`createTheme` turns brand seeds and token overrides into a class name, an inline style object and a stylesheet. It scores every required text and background pair in light and dark against WCAG AA (4.5:1) and lists the failures in `contrastIssues`. Hex colours, `light-dark()` pairs, aliases such as `var(--jp-color-accent-subtle)` and ramp references such as `var(--jp-accent-600)` are scored; anything else, such as `color-mix()`, is skipped. Selection and status colours are checked too.",
    ),
    code(
      "ts",
      `import { createTheme } from "@jplimack/styles";

export const acme = createTheme({
  name: "acme",
  hues: { accent: { hue: 150 } },
  radius: "0.75rem",
  tokens: { "color-accent": { light: "#0a7d4f", dark: "#34d399" } },
});

// An empty array means every pair passes. Pass strict: true to throw instead.
console.log(acme.contrastIssues);`,
      "theme.ts",
    ),
    code(
      "tsx",
      `import { acme } from "./theme";

// Apply to <html> for the whole app, or to any element to scope it.
export function PartnerPanel({ children }: { children: React.ReactNode }) {
  return <section className={acme.className}>{children}</section>;
}`,
      "partner-panel.tsx",
    ),
    prose(
      "Write `acme.css` into a stylesheet at build time, or set `acme.style` as an inline `style` when you cannot ship a stylesheet.",
    ),
  ],
};

export const stylesProviderSection: GuideSection = {
  id: "styles-provider",
  title: "StylesProvider defaults",
  blocks: [
    prose(
      "`StylesProvider` sets default props for every instance of a named component in a subtree. A prop set on the instance still wins. Keep the `defaults` object stable, as a module constant, so consumers do not re-render.",
    ),
    code(
      "tsx",
      `"use client";

import { Button, StylesProvider } from "@jplimack/styles";
import type { ReactNode } from "react";

const DEFAULTS = { Button: { variant: "outline", size: "sm" } };

export function CompactActions({ children }: { children: ReactNode }) {
  return <StylesProvider defaults={DEFAULTS}>{children}</StylesProvider>;
}

export function Demo() {
  return (
    <CompactActions>
      <Button>Outline and small</Button>
      <Button variant="solid">Solid and small</Button>
    </CompactActions>
  );
}`,
      "compact-actions.tsx",
    ),
    prose(
      "Defaults are honoured by `Button`, `Select`, `Tabs`, `DialogContent` and `ThemeToggle`. Components that render in server components (`Badge`, `Card`, `Input`, `Logo`) cannot read them.",
    ),
  ],
};

export const darkModeSection: GuideSection = {
  id: "dark-mode",
  title: "Dark mode control",
  blocks: [
    prose(
      "The mode is `light`, `dark` or `auto`, and `auto` follows the operating system. `ThemeProvider` remembers the visitor's choice in `localStorage` under `jp-theme`. If you change `defaultMode` or `storageKey`, give `ThemeScript` the same values or the first paint will disagree with the provider.",
    ),
    code(
      "tsx",
      `<head>
  <ThemeScript defaultMode="dark" storageKey="acme-theme" />
</head>
<body>
  <ThemeProvider defaultMode="dark" storageKey="acme-theme">{children}</ThemeProvider>
</body>`,
      "app/layout.tsx",
    ),
    prose(
      "Read or set the mode from any client component with `useTheme`, which returns `mode`, `resolvedMode` and `setMode`. Force one region with `data-theme` on its element.",
    ),
    code(
      "tsx",
      `"use client";

import { Button, useTheme } from "@jplimack/styles";

export function ResetTheme() {
  const { mode, resolvedMode, setMode } = useTheme();
  return (
    <Button variant="outline" onClick={() => setMode("auto")}>
      Use system theme (now {resolvedMode}, set to {mode})
    </Button>
  );
}`,
      "reset-theme.tsx",
    ),
    code("tsx", `<section data-theme="dark">This region is always dark.</section>`, "page.tsx"),
  ],
};

export const themingSections: GuideSection[] = [
  defaultLookSection,
  cssVariablesSection,
  presetsSection,
  scopedThemeSection,
  createThemeSection,
  stylesProviderSection,
  darkModeSection,
];

export const rulesSection: GuideSection = {
  id: "rules",
  title: "Rules for writing UI with this library",
  blocks: [
    list(
      "Colours, spacing, radii and fonts come from `var(--jp-*)` tokens. Never hard-code a hex value.",
      "Check a component's props with `styles_get_component` before using it.",
      "Every input needs a label; every icon-only button needs an `aria-label`.",
    ),
  ],
};

export const chartsSection: GuideSection = {
  id: "charts",
  title: "Charts",
  blocks: [
    prose(
      "Chart components live in two extra entry points so that apps without charts do not pay for the chart engines. The engines are optional peer dependencies: install the ones the entry point needs.",
    ),
    list(
      "`@jplimack/styles/charts` needs `recharts` and `react-is`.",
      "`@jplimack/styles/charts/financial` needs `lightweight-charts`.",
    ),
    code(
      "sh",
      `pnpm add recharts react-is
pnpm add lightweight-charts`,
    ),
    prose(
      "Chart styles ship in their own sheet. Import it after the main stylesheet; on Tailwind 3 import `charts.unlayered.css` after `styles.unlayered.css`.",
    ),
    code(
      "css",
      `@import "@jplimack/styles/styles.css";
@import "@jplimack/styles/charts.css";`,
      "app/globals.css",
    ),
    prose(
      "The supported ranges are `recharts` ^3.11.3, `react-is` ^18.2.0 or ^19.0.0 and `lightweight-charts` ^5.3.0.",
    ),
  ],
};

export const iconsSection: GuideSection = {
  id: "icons",
  title: "Icons",
  blocks: [
    prose(
      "Components never bundle an icon set. Every prop that takes an icon (`startIcon`, `endIcon`, `icon`, and the children of `IconButton`) accepts any React node. The recommended set is lucide-react, an optional peer dependency: install it only if you use it.",
    ),
    prose(
      "The component examples, here and from `styles_get_component`, import their icons from lucide-react, so install it before you paste one that does.",
    ),
    code("sh", "pnpm add lucide-react"),
    code(
      "tsx",
      `import { Button } from "@jplimack/styles";
import { ArrowRightIcon, SaveIcon } from "lucide-react";

export function WithIcons() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
      <Button startIcon={<SaveIcon size="1em" aria-hidden />}>Save draft</Button>
      <Button variant="outline" endIcon={<ArrowRightIcon size="1em" aria-hidden />}>Continue</Button>
    </div>
  );
}`,
    ),
    list(
      'Pass `size="1em"` so the icon follows the size of the slot it sits in.',
      "Add `aria-hidden`: the label next to the icon already names the action.",
      "An icon-only button still needs an `aria-label` on the `IconButton`.",
      "An icon that carries meaning with no text beside it needs its own `aria-label` instead of `aria-hidden`.",
    ),
  ],
};

const MCP_RUN = ["npx", "-y", MCP_PACKAGE_NAME];

const MCP_AUTH_NOTE =
  "With `npx` the server is downloaded from GitHub Packages, so the same registry auth as the install applies: the `@jplimack` registry line in an `.npmrc` that `npx` can read, and a token with `read:packages`. A program started from a terminal inherits `NODE_AUTH_TOKEN`. An app started from the dock or the Start menu does not, so for those put the token in your user-level `~/.npmrc` instead.";

export const mcpAuthSection: GuideSection = {
  id: "mcp-auth",
  title: "GitHub Packages auth for npx",
  blocks: [
    prose(MCP_AUTH_NOTE),
    code(
      "ini",
      `@jplimack:registry=${REGISTRY_URL}
//npm.pkg.github.com/:_authToken=<your token>`,
      "~/.npmrc",
    ),
    prose(
      "That file sits outside any repository and holds a real token, so keep it readable only by you (`chmod 600 ~/.npmrc`). Use the `${NODE_AUTH_TOKEN}` form instead whenever the tool inherits your shell environment.",
    ),
  ],
};

const PORTABLE_MCP_JSON = JSON.stringify(
  {
    mcpServers: {
      [MCP_SERVER_NAME]: {
        type: "stdio",
        command: MCP_RUN[0],
        args: MCP_RUN.slice(1),
        env: { NODE_AUTH_TOKEN: "${NODE_AUTH_TOKEN}" },
      },
    },
  },
  null,
  2,
);

export const mcpClientSections: GuideSection[] = [
  {
    id: "claude-code",
    title: "Claude Code",
    blocks: [
      prose(
        "Add the server from a terminal. Options go before the server name, and `--` separates them from the command that starts the server. `--scope project` writes `.mcp.json` in the project root so the team shares it; `--scope user` makes it available in all your projects; the default `local` keeps it private to you in this project. `--env` forwards the token without writing it down.",
      ),
      code(
        "sh",
        `claude mcp add --transport stdio --scope project \\
  --env NODE_AUTH_TOKEN='\${NODE_AUTH_TOKEN}' \\
  ${MCP_SERVER_NAME} -- ${MCP_RUN.join(" ")}`,
      ),
      prose(
        "Single quotes keep your shell from expanding the variable, so `.mcp.json` stores the reference and Claude Code expands it when it starts the server. Check the result with `claude mcp list`, or `/mcp` inside a session.",
      ),
      code("json", PORTABLE_MCP_JSON, ".mcp.json"),
    ],
    sources: [{ label: "Claude Code docs: MCP", url: "https://code.claude.com/docs/en/mcp" }],
  },
  {
    id: "claude-desktop",
    title: "Claude Desktop",
    blocks: [
      prose(
        "Open the Claude menu, choose Settings, then Developer, then Edit Config. The file is `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS and `%APPDATA%\\Claude\\claude_desktop_config.json` on Windows. Add the server, then quit and restart Claude Desktop completely. Claude Desktop does not inherit your shell environment, so authenticate with the user-level `~/.npmrc` shown above.",
      ),
      code(
        "json",
        JSON.stringify(
          { mcpServers: { [MCP_SERVER_NAME]: { command: MCP_RUN[0], args: MCP_RUN.slice(1) } } },
          null,
          2,
        ),
        "claude_desktop_config.json",
      ),
    ],
    sources: [
      {
        label: "Model Context Protocol: Connect to local MCP servers",
        url: "https://modelcontextprotocol.io/docs/develop/connect-local-servers",
      },
    ],
  },
  {
    id: "cursor",
    title: "Cursor",
    blocks: [
      prose(
        "Create `.cursor/mcp.json` in the project for a shared setup, or `~/.cursor/mcp.json` to use the server in every project. `${env:NAME}` passes a variable from the environment Cursor was started in.",
      ),
      code(
        "json",
        JSON.stringify(
          {
            mcpServers: {
              [MCP_SERVER_NAME]: {
                type: "stdio",
                command: MCP_RUN[0],
                args: MCP_RUN.slice(1),
                env: { NODE_AUTH_TOKEN: "${env:NODE_AUTH_TOKEN}" },
              },
            },
          },
          null,
          2,
        ),
        ".cursor/mcp.json",
      ),
    ],
    sources: [{ label: "Cursor docs: MCP", url: "https://cursor.com/docs/context/mcp" }],
  },
  {
    id: "vscode",
    title: "VS Code",
    blocks: [
      prose(
        "VS Code reads the same `.mcp.json` in the project root as Claude Code, so one checked-in file serves both. It takes the token from the environment VS Code was started in; for every project, put the same `mcpServers` entry in `~/.copilot/mcp-config.json`.",
      ),
      code("json", PORTABLE_MCP_JSON, ".mcp.json"),
      prose(
        "If you would rather have VS Code ask for the token once and keep it in its secret storage, use the editor-managed `.vscode/mcp.json` instead. Its top-level key is `servers`, and its `inputs` entry is not understood by the portable file. VS Code documents this format as the one for its Local harness, due for removal in February 2027.",
      ),
      code(
        "json",
        JSON.stringify(
          {
            inputs: [
              {
                type: "promptString",
                id: "github-token",
                description: "GitHub token with read:packages",
                password: true,
              },
            ],
            servers: {
              [MCP_SERVER_NAME]: {
                type: "stdio",
                command: MCP_RUN[0],
                args: MCP_RUN.slice(1),
                env: { NODE_AUTH_TOKEN: "${input:github-token}" },
              },
            },
          },
          null,
          2,
        ),
        ".vscode/mcp.json",
      ),
    ],
    sources: [
      {
        label: "VS Code docs: MCP configuration reference",
        url: "https://code.visualstudio.com/docs/agents/reference/mcp-configuration",
      },
    ],
  },
];

export const mcpHttpSection: GuideSection = {
  id: "http",
  title: "Streamable HTTP",
  blocks: [
    prose(
      "Clients that cannot start a local process can connect over streamable HTTP instead. Start the server in a terminal; it listens on 127.0.0.1 only and keeps no sessions.",
    ),
    code("sh", `${MCP_RUN.join(" ")} --http --port ${DEFAULT_HTTP_PORT}`),
    prose("Then point the client at the URL. Keep the terminal open while you work."),
    code(
      "json",
      JSON.stringify(
        {
          mcpServers: {
            [MCP_SERVER_NAME]: {
              type: "http",
              url: `http://${LOOPBACK_HOST}:${DEFAULT_HTTP_PORT}${MCP_HTTP_PATH}`,
            },
          },
        },
        null,
        2,
      ),
      ".mcp.json",
    ),
    prose(
      "Anything on this machine can reach that port while the server runs, and it has no authentication, so stop it when you are done. Requests from other hosts or web origins are refused.",
    ),
  ],
};

export const mcpRepoSection: GuideSection = {
  id: "repo-config",
  title: "This repository's .mcp.json",
  blocks: [
    prose(
      "When you work on the library itself, the checked-in `.mcp.json` runs the server from the local build instead of the registry. Run `make build` first.",
    ),
    code(
      "json",
      JSON.stringify(
        {
          mcpServers: {
            [MCP_SERVER_NAME]: { command: "node", args: ["packages/mcp/dist/bin.js"] },
          },
        },
        null,
        2,
      ),
      ".mcp.json",
    ),
  ],
};
