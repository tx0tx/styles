import { useEffect } from "react";
import { fontsHref } from "./theme-spec.ts";

const FONTS_LINK_ID = "theme-picker-fonts";

/**
 * Keeps one Google Fonts stylesheet in the head, listing only the families the given type candidates
 * use. The picker is the only page that adds it; a shipped theme would install `@fontsource`.
 */
export function useGoogleFonts(typeIds: readonly string[]): void {
  const href = fontsHref(typeIds);
  useEffect(() => {
    if (!href) return;
    let link = document.getElementById(FONTS_LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = FONTS_LINK_ID;
      link.rel = "stylesheet";
      document.head.append(link);
    }
    if (link.href !== href) link.href = href;
  }, [href]);
}
