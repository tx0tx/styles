"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_STORAGE_KEY,
  THEME_ATTRIBUTE,
  type ThemeMode,
  themeScript,
} from "./theme-script.ts";

export type { ThemeMode };
export type ResolvedThemeMode = "light" | "dark";

export interface ThemeContextValue {
  /** What the user chose. `auto` follows the operating system. */
  mode: ThemeMode;
  /** What is actually showing. */
  resolvedMode: ResolvedThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const DARK_QUERY = "(prefers-color-scheme: dark)";
const CHANGE_EVENT = "jp-theme-change";

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark" || value === "auto";
}

/** The visitor's saved choice, or `null` when they have not made one. */
function readStoredMode(storageKey: string): ThemeMode | null {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return isMode(stored) ? stored : null;
  } catch {
    // Storage can be blocked (private mode, sandboxed iframe); fall back to the default.
    return null;
  }
}

function subscribeToMode(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function subscribeToSystem(onChange: () => void): () => void {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function applyMode(mode: ThemeMode): void {
  const root = document.documentElement;
  if (mode === "auto") root.removeAttribute(THEME_ATTRIBUTE);
  else root.setAttribute(THEME_ATTRIBUTE, mode);
}

export interface ThemeProviderProps {
  children?: ReactNode;
  /**
   * Mode used until the visitor picks one.
   * @default "auto"
   */
  defaultMode?: ThemeMode;
  /**
   * localStorage key that remembers the visitor's choice.
   * @default "jp-theme"
   */
  storageKey?: string;
}

/** Tracks light/dark/auto, persists the choice and keeps tabs in sync. */
export function ThemeProvider({
  children,
  defaultMode = "auto",
  storageKey = DEFAULT_STORAGE_KEY,
}: ThemeProviderProps) {
  const storedMode = useSyncExternalStore(
    subscribeToMode,
    () => readStoredMode(storageKey),
    () => null,
  );
  const systemDark = useSyncExternalStore(
    subscribeToSystem,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
  const mode = storedMode ?? defaultMode;

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  const setMode = useCallback(
    (next: ThemeMode) => {
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Storage blocked: the choice still applies for this page view.
      }
      applyMode(next);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [storageKey],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedMode: mode === "auto" ? (systemDark ? "dark" : "light") : mode,
      setMode,
    }),
    [mode, systemDark, setMode],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Reads the current mode. Must be used under `ThemeProvider`. */
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}

export interface ThemeScriptProps {
  /** @default "jp-theme" */
  storageKey?: string;
  /**
   * Must match the provider's `defaultMode`.
   * @default "auto"
   */
  defaultMode?: ThemeMode;
  /** CSP nonce for the inline script. */
  nonce?: string;
}

/**
 * Render in `<head>` to apply the saved mode before first paint.
 * The script body is a fixed template; only the JSON-escaped storage key and default mode vary.
 */
export function ThemeScript({
  storageKey = DEFAULT_STORAGE_KEY,
  defaultMode = "auto",
  nonce,
}: ThemeScriptProps) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      // Safe: a fixed template whose only inputs are JSON-escaped, see themeScript().
      dangerouslySetInnerHTML={{ __html: themeScript(storageKey, defaultMode) }}
    />
  );
}
