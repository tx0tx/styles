export const DEFAULT_STORAGE_KEY = "jp-theme";
export const THEME_ATTRIBUTE = "data-theme";

export type ThemeMode = "light" | "dark" | "auto";

/** `<` is escaped so a hostile value cannot close the script element. */
function scriptLiteral(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * Source for an inline script that applies the saved mode, or `defaultMode`
 * when nothing is saved, before first paint, so a visitor never sees a flash
 * of the wrong scheme.
 */
export function themeScript(
  storageKey: string = DEFAULT_STORAGE_KEY,
  defaultMode: ThemeMode = "auto",
): string {
  return `(function(){var m=${scriptLiteral(defaultMode)};try{var s=localStorage.getItem(${scriptLiteral(storageKey)});if(s==="light"||s==="dark"||s==="auto")m=s}catch(e){}if(m==="light"||m==="dark"){document.documentElement.setAttribute("${THEME_ATTRIBUTE}",m)}})()`;
}
