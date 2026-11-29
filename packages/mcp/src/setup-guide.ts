type TailwindVersion = "none" | "3" | "4";

const INSTALL = `## 1. Install

The package is on GitHub Packages. Add to the app's \`.npmrc\`:

\`\`\`ini
@jplimack:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=\${NODE_AUTH_TOKEN}
\`\`\`

\`NODE_AUTH_TOKEN\` is a GitHub token with the \`read:packages\` scope. Never commit the token itself.

\`\`\`sh
pnpm add @jplimack/styles
\`\`\``;

const STYLES: Record<TailwindVersion, string> = {
  none: `## 2. Load the styles

In the root layout (for Next.js, \`app/layout.tsx\`):

\`\`\`tsx
import "@jplimack/styles/fonts/inter.css";
import "@jplimack/styles/styles.css";
\`\`\`

The library's CSS lives in cascade layers, so any style the app writes wins without \`!important\`.`,
  "4": `## 2. Load the styles (Tailwind 4)

In the app's global stylesheet, declare the layer order first. The library layer goes after Tailwind's reset and before its utilities, so the reset cannot undo component styles and utilities can still override them:

\`\`\`css
@layer theme, base, jp, components, utilities;
@import "tailwindcss";
@import "@jplimack/styles/fonts/inter.css";
@import "@jplimack/styles/styles.css";
@import "@jplimack/styles/tailwind.css";
\`\`\`

\`tailwind.css\` adds utilities for the tokens: \`bg-jp-surface\`, \`text-jp-fg-muted\`, \`border-jp-border\`, \`rounded-jp-md\`, \`font-jp-sans\`.`,
  "3": `## 2. Load the styles (Tailwind 3)

Tailwind 3's reset is not layered, so it would override layered library styles. Use the unlayered build and place it between Tailwind's reset and its utilities. Import order is cascade order, so split the Tailwind directives into two files and import everything from the root layout:

\`\`\`css
/* app/tailwind-base.css */
@tailwind base;
@tailwind components;
\`\`\`

\`\`\`css
/* app/globals.css */
@tailwind utilities;
\`\`\`

\`\`\`tsx
// app/layout.tsx
import "./tailwind-base.css";
import "@jplimack/styles/fonts/inter.css";
import "@jplimack/styles/styles.unlayered.css";
import "./globals.css";
\`\`\`

To use the tokens as utilities (\`bg-jp-surface\`, \`text-jp-fg-muted\`, \`rounded-jp-md\`), add the preset in \`tailwind.config\`:

\`\`\`js
import jpPreset from "@jplimack/styles/tailwind";
export default { presets: [jpPreset], content: ["./src/**/*.{ts,tsx}"] };
\`\`\``,
};

const SHADCN = `## Existing shadcn/ui theme

If the app already defines shadcn variables (\`--background\`, \`--primary\`, ...), import the bridge after the library styles and the components follow the app's current theme:

\`\`\`css
@import "@jplimack/styles/compat/shadcn.css";
\`\`\``;

const THEME = `## 3. Light, dark and auto

With nothing else, the UI follows the operating system. To let visitors choose and remember a mode:

\`\`\`tsx
import { ThemeProvider, ThemeScript, ThemeToggle } from "@jplimack/styles";

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
}
\`\`\`

Put \`<ThemeToggle />\` anywhere under the provider. To force a scheme on part of a page, set \`data-theme="dark"\` (or \`"light"\`) on that element.

## 4. Brand it

Change the seeds and everything derived from them follows (call \`styles_create_theme\` to generate these):

\`\`\`css
:root {
  --jp-accent-hue: 150;
  --jp-radius: 0.75rem;
}
\`\`\`

To override a derived token directly, include \`[data-theme]\` in the selector so the override also holds inside scheme-scoped sections:

\`\`\`css
:root,
[data-theme] {
  --jp-color-accent: light-dark(#0a7d4f, #34d399);
}
\`\`\`

## Rules for writing UI with this library

- Colours, spacing, radii and fonts come from \`var(--jp-*)\` tokens. Never hard-code a hex value.
- Check a component's props with \`styles_get_component\` before using it.
- Every input needs a label; every icon-only button needs an \`aria-label\`.`;

export function setupGuide(tailwind: TailwindVersion, shadcn: boolean): string {
  return [
    "# Set up @jplimack/styles",
    INSTALL,
    STYLES[tailwind],
    ...(shadcn ? [SHADCN] : []),
    THEME,
  ].join("\n\n");
}
