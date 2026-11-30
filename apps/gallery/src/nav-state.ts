export const NAV_STORAGE_KEY = "jp-gallery-nav-v1";

export const DEFAULT_OPEN_SECTIONS: readonly string[] = ["docs"];

export function loadOpenSections(): string[] {
  try {
    const saved = window.localStorage.getItem(NAV_STORAGE_KEY);
    if (saved === null) return [...DEFAULT_OPEN_SECTIONS];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [...DEFAULT_OPEN_SECTIONS];
    return parsed.filter((entry): entry is string => typeof entry === "string");
  } catch {
    // Unreadable or blocked storage: start from the defaults.
    return [...DEFAULT_OPEN_SECTIONS];
  }
}

export function saveOpenSections(ids: readonly string[]): void {
  try {
    window.localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Blocked or full storage: the sections still open and close, they are just not remembered.
  }
}
