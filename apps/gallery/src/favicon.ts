import { jplimack } from "@jplimack/styles/brand";
import { oklchToHex } from "@styles-src/theme/color.ts";
import { resolveSemantic } from "@styles-src/theme/resolve.ts";
import { logoSvg } from "./logo-svg.ts";

/** The favicon is the brand mark, rendered from the same artwork as everything else. */
export function setFavicon(): void {
  const mark = jplimack.logos.find((logo) => logo.variant === "mark");
  if (!mark) return;
  const palette = {
    accent: oklchToHex(resolveSemantic("accent", "light")),
    onAccent: oklchToHex(resolveSemantic("accent-fg", "light")),
    ink: oklchToHex(resolveSemantic("fg", "light")),
  };
  const svg = logoSvg(mark, palette);
  const link = document.createElement("link");
  link.rel = "icon";
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  document.head.append(link);
}
