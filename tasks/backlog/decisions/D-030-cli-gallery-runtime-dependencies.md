---
id: D-030
title: May @jplimack/styles-cli ship the gallery with Vite and the library's packages as runtime dependencies?
type: approval
state: answered
answer: "A: approve; @jplimack/styles-cli declares Vite, @vitejs/plugin-react, React and the library's imports as runtime dependencies (all already pinned in the workspace). Ruled under the owner's standing approval, 2026-11-29."
who: user
blocks: [T-0434, T-0435]
---

## Question
Do you approve `@jplimack/styles-cli` declaring Vite, `@vitejs/plugin-react`, React and every package the library and gallery import as runtime dependencies, so `jp-styles gallery` can run the gallery inside an app's project?

## Options
- A. **Approve.** The CLI package ships the gallery and library sources (about 4 MB uncompressed) and depends on, at the versions already pinned in the workspace: `vite 8.4.0`, `@vitejs/plugin-react 6.3.0`, `react 19.3.1`, `react-dom 19.3.1`, `react-is 19.3.1`, `@base-ui/react 1.9.0`, `@tanstack/react-table 9.3.1`, `@tanstack/react-virtual 3.14.28`, `cmdk 1.1.1`, `embla-carousel-react 8.6.0`, `react-day-picker 10.0.2`, `recharts 3.11.3`, `lightweight-charts 5.3.0`, `@fontsource-variable/jetbrains-mono 5.3.0`. None is new to the workspace; they are new to a published package. Only developers who add the CLI as a dev dependency install them; `@jplimack/styles` and `@jplimack/styles-mcp` are unchanged. Unblocks T-0434 and T-0435 as written.
- B. **Deny.** The CLI ships `theme build` only (T-0430, T-0431). Previewing a theme and brand stays in this repository: `make gallery THEME=… BRAND=…` (T-0432, T-0433), which needs a checkout. T-0434 and T-0435 are cancelled.
- C. **Approve, but in `@jplimack/styles-mcp`.** Same dependencies, added to the MCP package instead. Every agent session that starts the MCP server through `npx` then downloads Vite and the gallery; not recommended. T-0434 and T-0435 move to `packages/mcp`.

## Recommendation
A. The draft's goal is that "a consumer views the whole library in its own theme and brand", and the gallery reads library source (component examples, theme internals, MCP docs data) that the published library does not contain, so it cannot run without those sources and a bundler. Every dependency is already pinned and Renovate-managed in the workspace, Renovate updates a package name across all `package.json` files in one PR, and keeping them in a separate tool package (decided in T-0430) leaves apps and agents untouched. B loses the outcome for anyone without a checkout; C slows every agent's MCP start-up.

## What it blocks
T-0434 (ship the gallery's sources inside the CLI) and T-0435 (`jp-styles gallery`). T-0430 to T-0433 do not wait: the package, `theme build` and the in-repo `make gallery BRAND= THEME=` seams are useful under every answer.
