# Invariants

These hold everywhere in @jplimack/styles. A change that breaks one is wrong even if every test passes;
say so and stop rather than work around it.

- **AA contrast in both schemes.** Every required text/background token pair (`CONTRAST_PAIRS` in
  `packages/styles/src/tokens/definitions.ts`) meets WCAG AA (4.5:1) in light and in dark, for the
  default theme and for any accent hue. Checked by `packages/styles/src/theme/theme.test.tsx`.
- **Every example renders on the server and passes axe.** Each `export function` in a
  `*.examples.tsx` renders with `renderToString`, renders on the client, and has zero axe violations.
  Checked by `packages/styles/src/manifest.test.tsx`; a failing example is fixed, never skipped.
- **Generators own generated files.** No `*.generated.*` file is edited by hand; `make generate`
  writes them and `make generate-check` fails when they are stale.
- **Consumer styles always win.** Library CSS ships inside the `jp.*` cascade layers (plus the
  unlayered build for Tailwind 3 apps) and uses no `!important` except the reduced-motion override, so
  an app overrides any library style without `!important`. Checked by `make test-consumers`.
- **Semver through conventional commits.** A change that removes or renames an export, prop, token,
  class name or CSS variable, or changes its meaning, ships only in a commit marked as a breaking change
  (`feat!:` or a `BREAKING CHANGE:` footer). Checked by commitlint and review.
- **Renovate and release-please own versions.** Dependency versions change only through Renovate PRs
  (or an owner-approved addition), and package versions, tags and changelogs only through
  release-please; nothing bumps a version or publishes by hand.
