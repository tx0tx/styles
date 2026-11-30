import type { BrandLogo, LogoPalette } from "@jplimack/styles/brand";
import { oklchToHex } from "@styles-src/theme/color.ts";
import { type HueOverrides, resolveSemantic, type Scheme } from "@styles-src/theme/resolve.ts";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export function logoSvg(logo: BrandLogo, palette: LogoPalette): string {
  return renderToStaticMarkup(createElement(logo.Artwork, { palette }));
}

/** Concrete colours for exported files, which cannot read CSS variables. */
export function exportPalette(scheme: Scheme, hues: HueOverrides): LogoPalette {
  return {
    accent: oklchToHex(resolveSemantic("accent", scheme, hues)),
    onAccent: oklchToHex(resolveSemantic("accent-fg", scheme, hues)),
    ink: oklchToHex(resolveSemantic("fg", scheme, hues)),
  };
}
