# @jplimack/styles

Themeable React components, design tokens, fonts and a brand book, shared across projects.

- **Components** with light, dark and auto colour schemes built in.
- **Tokens** as CSS custom properties: change a few seeds and everything follows.
- **Gallery and brand book** generated from the components themselves.
- **MCP server** so coding agents use the library correctly.

## Use it in an app

Add to the app's `.npmrc` (the packages are private, on GitHub Packages):

```ini
@jplimack:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` is a GitHub token with `read:packages`. Then:

```sh
pnpm add @jplimack/styles
```

```tsx
// app/layout.tsx
import "@jplimack/styles/fonts/inter.css";
import "@jplimack/styles/styles.css";
import { ThemeProvider, ThemeScript } from "@jplimack/styles";
```

Tailwind apps need a specific import order; working setups for Tailwind 3, Tailwind 4 and no Tailwind are in [`fixtures/`](fixtures) and are built in CI.

### Make it yours

```css
:root {
  --jp-accent-hue: 150; /* brand colour */
  --jp-radius: 0.75rem; /* corner radius */
}
```

Or generate a theme in TypeScript with `createTheme()`, or interactively in the gallery's theme editor. To override a derived token directly, use `:root, [data-theme] { ... }` so it also holds inside scheme-scoped sections.

Renovate in a consuming repo needs access to the registry:

```json5
{
  hostRules: [{ matchHost: "npm.pkg.github.com", hostType: "npm", encrypted: { token: "<encrypted token>" } }],
}
```

## Use it from an agent

```json
{
  "mcpServers": {
    "jplimack-styles": { "command": "npx", "args": ["-y", "@jplimack/styles-mcp"] }
  }
}
```

## Work on it

Everything runs through `make`; run `make help` for the full list.

| Command | What it does |
| --- | --- |
| `make gallery` | Serve the gallery and brand book with hot reload |
| `make new-component NAME=date-picker CATEGORY=forms` | Scaffold a component |
| `make test` | Unit, server-render and accessibility suites |
| `make test-react18` | The same suites on React 18 |
| `make test-consumers` | Build the fixture apps against the packed library |
| `make mcp-inspect` | Call every MCP tool on the built server |
| `make ci` | Everything CI runs |

A component is one folder in `packages/styles/src/components/`. Its props, examples and metadata are read into a manifest that drives the gallery, the MCP server and the generated tests, so adding the folder is the only step.

Requires Node 24 or newer. `pnpm` and `trunk` are installed into `./bin` at pinned versions by `make`.
