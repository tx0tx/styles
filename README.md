# @tx0tx/styles

[![ci](https://github.com/tx0tx/styles/actions/workflows/ci.yml/badge.svg)](https://github.com/tx0tx/styles/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/tx0tx/styles?filter=styles-v*&sort=semver)](https://github.com/tx0tx/styles/releases)
[![license](https://img.shields.io/github/license/tx0tx/styles)](LICENSE)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/tx0tx/styles/badge)](https://scorecard.dev/viewer/?uri=github.com/tx0tx/styles)

Themeable React components, design tokens, fonts and a brand book, shared across projects.

- **Components** with light, dark and auto colour schemes built in.
- **Tokens** as CSS custom properties: change a few seeds and everything follows.
- **A default look** of warm paper and ink in Inter Tight, with a cyan signal colour for selection and focus, plus ready-made presets in `@tx0tx/styles/themes`.
- **Gallery and brand book** generated from the components themselves.
- **MCP server** so coding agents use the library correctly.

## Use it in an app

The packages are private, on GitHub Packages. Create a GitHub token (classic) with `read:packages`, expose it as `NODE_AUTH_TOKEN`, point the `@tx0tx` scope at the registry in `.npmrc`, then:

```sh
pnpm add @tx0tx/styles
```

The full instructions live in the gallery's **Docs** section (run `make gallery`):

- **Getting started**: token, `.npmrc`, install, first component.
- **Using it in a project**: stylesheet setup for Tailwind 4, Tailwind 3, no Tailwind and existing shadcn apps, plus Next.js and Vite.
- **Theming**: the default look, CSS variables, theme presets, scoped themes, `createTheme`, `StylesProvider`, dark mode.
- **Examples**: copyable compositions, tested for accessibility.
- **MCP server**: connect Claude Code, Claude Desktop, Cursor or VS Code.

Working setups for each Tailwind version are in [`fixtures/`](fixtures) and are built in CI.

The setup text is written once, as data in [`packages/mcp/src/guide.ts`](packages/mcp/src/guide.ts). The gallery pages and the MCP `styles_get_setup_guide` tool both render it, so edit it there and not here.

## Use it from an agent

```sh
claude mcp add --transport stdio --scope project \
  --env NODE_AUTH_TOKEN='${NODE_AUTH_TOKEN}' \
  jplimack-styles -- npx -y @tx0tx/styles-mcp
```

Configuration for other tools, and the list of tools the server exposes, is on the gallery's MCP server page.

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
