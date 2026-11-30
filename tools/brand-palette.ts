import type { LogoPalette } from "../packages/styles/src/brand/define.ts";
import type { TemplatePalette } from "../packages/styles/src/brand/templates.tsx";
import { oklchToHex } from "../packages/styles/src/theme/color.ts";
import { resolveSemantic, type Scheme } from "../packages/styles/src/theme/resolve.ts";

export function exportPalette(scheme: Scheme): LogoPalette {
  return {
    accent: oklchToHex(resolveSemantic("accent", scheme)),
    onAccent: oklchToHex(resolveSemantic("accent-fg", scheme)),
    ink: oklchToHex(resolveSemantic("fg", scheme)),
  };
}

export function exportTemplatePalette(scheme: Scheme): TemplatePalette {
  return {
    ...exportPalette(scheme),
    paper: oklchToHex(resolveSemantic("bg", scheme)),
    muted: oklchToHex(resolveSemantic("fg-muted", scheme)),
    line: oklchToHex(resolveSemantic("border", scheme)),
  };
}
