import type { BrandLogo, LogoPalette } from "@jplimack/styles/brand";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export function logoSvg(logo: BrandLogo, palette: LogoPalette): string {
  return renderToStaticMarkup(createElement(logo.Artwork, { palette }));
}
