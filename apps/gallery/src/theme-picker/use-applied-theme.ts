import { useEffect } from "react";
import { useGoogleFonts } from "./fonts.ts";
import { useAppliedTheme } from "./picker-store.ts";
import { themeScopeProps } from "./theme-spec.ts";

/**
 * While "apply to the whole gallery" is on, puts the picked theme on `<html>` the way a consumer
 * would, so popups that render in the body inherit it too.
 */
export function useApplyPickerTheme(): void {
  const { picks, chrome } = useAppliedTheme();
  useGoogleFonts(chrome ? [picks.pairing] : []);

  useEffect(() => {
    if (!chrome) return;
    const root = document.documentElement;
    const { className, style, "data-elevation": elevation } = themeScopeProps(picks);
    const properties = Object.entries(style);
    for (const [name, value] of properties) root.style.setProperty(name, String(value));
    root.classList.add(className);
    root.dataset.elevation = elevation;
    return () => {
      for (const [name] of properties) root.style.removeProperty(name);
      root.classList.remove(className);
      delete root.dataset.elevation;
    };
  }, [picks, chrome]);
}
