# Changelog

## [0.5.1](https://github.com/tx0tx/styles/compare/styles-v0.5.0...styles-v0.5.1) (2026-12-02)


### Bug Fixes

* apply the default theme mode when the saved value is not a mode ([81e2647](https://github.com/tx0tx/styles/commit/81e2647d53417e1518a8fd69a49998a8d025c3f1))

## [0.5.0](https://github.com/tx0tx/styles/compare/styles-v0.4.2...styles-v0.5.0) (2026-11-30)


### ⚠ BREAKING CHANGES

* install @tx0tx/styles (and -mcp, -cli), point the @tx0tx scope at

### Features

* publish the packages under the [@tx0tx](https://github.com/tx0tx) scope ([3c78003](https://github.com/tx0tx/styles/commit/3c780038f56c962e2f08b819284e907d25ad6f29))

## [0.4.2](https://github.com/jplimack/styles/compare/styles-v0.4.1...styles-v0.4.2) (2026-11-30)


### Bug Fixes

* swap Tree and Kanban arrow keys in right-to-left layouts ([881b357](https://github.com/jplimack/styles/commit/881b357050c99db092f6b26419076dbacb1d4788))

## [0.4.1](https://github.com/jplimack/styles/compare/styles-v0.4.0...styles-v0.4.1) (2026-11-30)


### Features

* composed playgrounds, gallery search, CLI gallery bundle, RTL preview ([d312512](https://github.com/jplimack/styles/commit/d312512553a1c4d572a26676e060754c706da88a))

## [0.4.0](https://github.com/jplimack/styles/compare/styles-v0.3.4...styles-v0.4.0) (2026-11-30)


### ⚠ BREAKING CHANGES

* styles.css and styles.unlayered.css no longer contain chart or marketing component rules. Import @jplimack/styles/charts.css or @jplimack/styles/marketing.css (or their .unlayered.css twins) where you render them.

### Features

* ship chart and marketing styles in their own stylesheets ([ab74fe7](https://github.com/jplimack/styles/commit/ab74fe7c57a5b683ca4f7199264e803be9765022))

## [0.3.4](https://github.com/jplimack/styles/compare/styles-v0.3.3...styles-v0.3.4) (2026-11-30)


### Features

* dashboard, landing, sign-in and resource-list recipes, playground files ([6a3ea6e](https://github.com/jplimack/styles/commit/6a3ea6e80592c77b6ac4080efd1efc5d99effd59))

## [0.3.3](https://github.com/jplimack/styles/compare/styles-v0.3.2...styles-v0.3.3) (2026-11-30)


### Features

* recipe MCP tools, gallery recipes, snippet check, gallery budget, favicon ([b6dbf17](https://github.com/jplimack/styles/commit/b6dbf17a332ae2ccdd277bec29cc8023610b0242))

## [0.3.2](https://github.com/jplimack/styles/compare/styles-v0.3.1...styles-v0.3.2) (2026-11-30)


### Features

* recipes, agent-verify, brand icons, popup accessibility checks and brand-book components ([7c16dcc](https://github.com/jplimack/styles/commit/7c16dcc69916e81126973a4c41ccfda168e27585))

## [0.3.1](https://github.com/jplimack/styles/compare/styles-v0.3.0...styles-v0.3.1) (2026-11-30)


### Features

* theme build CLI, MCP --http, Palette, chart and marketing stylesheets, RTL fixes ([0562cc9](https://github.com/jplimack/styles/commit/0562cc95001e6cc7afa9cd1411b110e78fe9e938))

## [0.3.0](https://github.com/jplimack/styles/compare/styles-v0.2.0...styles-v0.3.0) (2026-11-30)


### ⚠ BREAKING CHANGES

* **data-table:** the pager's <nav> is now a <div> inside Pagination's own landmark, the jp-data-table__page-buttons class is removed, and the previous/next default labels are "Previous page" and "Next page". labels.pageButton names the numbered buttons.

### Features

* brand components, MCP HTTP server, accessibility fixes and JS budgets ([0e39c7c](https://github.com/jplimack/styles/commit/0e39c7cf75cbec6bc5af3b485e4121b8137985f1))
* **data-table:** page with the shared Pagination component ([9ec7016](https://github.com/jplimack/styles/commit/9ec7016a0f9fe203d125467e5fa82903e93fbe21))
* jp-styles CLI package, Playwright browser suite, llms.txt, lucide icons and RTL carousel ([aae85e8](https://github.com/jplimack/styles/commit/aae85e80b1172aee334d18100a8dd44d3cf444dc))

## [0.2.0](https://github.com/jplimack/styles/compare/styles-v0.1.0...styles-v0.2.0) (2026-11-29)


### ⚠ BREAKING CHANGES

* the accent colour tokens now resolve to ink by default; the accent hue drives selection and focus. Apply the classic preset to keep the old look, or override the accent tokens as the Theming docs describe.

### Features

* add character tokens and six distinct theme presets ([465e884](https://github.com/jplimack/styles/commit/465e88481202b0ad796183ab069f49684c66a782))
* make the warm ink theme the default and ship theme presets ([002ecd7](https://github.com/jplimack/styles/commit/002ecd730485c63060acc68d06223682f001f897))

## 0.1.0 (2026-11-29)


### Features

* add charts entry points with optional peer dependencies ([0d4779b](https://github.com/jplimack/styles/commit/0d4779b00588468a6c8a9f4b42a6b274aac67bf9))
* add core UI components ([cbce838](https://github.com/jplimack/styles/commit/cbce8381f7a998ef864e3fa99dbf488072b2a407))
* add getting started, setup, theming, examples and MCP docs to the gallery ([d7bdccf](https://github.com/jplimack/styles/commit/d7bdccf0e965799a406477e4a2909dd195ddfd8a))
* add navigation, data display, marketing, media and chart components ([3ddc199](https://github.com/jplimack/styles/commit/3ddc199a711c6dc559798d209f468f73afe49a97))
* scaffold design system with tokens, theming, gallery and MCP server ([6a9b499](https://github.com/jplimack/styles/commit/6a9b49958cfc262d63a3dd5b7f762a35927ef9db))
