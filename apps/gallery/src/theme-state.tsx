import { createTheme, type Theme, type ThemeOptions } from "@jplimack/styles";
import type { HueOverrides } from "@styles-src/theme/resolve.ts";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";

/** The knobs the theme editor exposes. Everything else in a theme derives from these. */
export interface EditorState {
  accentHue: number;
  accentChroma: number;
  neutralHue: number;
  neutralChroma: number;
  radiusRem: number;
  density: number;
  font: keyof typeof FONT_STACKS;
}

export const FONT_STACKS = {
  interTight:
    '"Inter Tight Variable", "Inter Tight", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  inter: '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif',
  system: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  mono: '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

export const DEFAULT_EDITOR_STATE: EditorState = {
  accentHue: 195,
  accentChroma: 0.8,
  neutralHue: 82,
  neutralChroma: 1,
  radiusRem: 0.375,
  density: 0.8,
  font: "interTight",
};

const STORAGE_KEY = "jp-gallery-theme-editor-v2";

interface ThemeEditorValue {
  state: EditorState;
  setState: (next: EditorState) => void;
  options: ThemeOptions;
  theme: Theme;
  isDefault: boolean;
}

const ThemeEditorContext = createContext<ThemeEditorValue | null>(null);

function loadState(): EditorState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved
      ? { ...DEFAULT_EDITOR_STATE, ...(JSON.parse(saved) as Partial<EditorState>) }
      : DEFAULT_EDITOR_STATE;
  } catch {
    // Unreadable or blocked storage: start from the defaults.
    return DEFAULT_EDITOR_STATE;
  }
}

/** Only the values that differ from the defaults, so exported themes stay minimal. */
function toThemeOptions(state: EditorState): ThemeOptions {
  const defaults = DEFAULT_EDITOR_STATE;
  const accent = {
    ...(state.accentHue !== defaults.accentHue ? { hue: state.accentHue } : {}),
    ...(state.accentChroma !== defaults.accentChroma ? { chroma: state.accentChroma } : {}),
  };
  const neutral = {
    ...(state.neutralHue !== defaults.neutralHue ? { hue: state.neutralHue } : {}),
    ...(state.neutralChroma !== defaults.neutralChroma ? { chroma: state.neutralChroma } : {}),
  };
  const hues = {
    ...(Object.keys(accent).length > 0 ? { accent } : {}),
    ...(Object.keys(neutral).length > 0 ? { neutral } : {}),
  };
  return {
    name: "custom",
    ...(Object.keys(hues).length > 0 ? { hues } : {}),
    ...(state.radiusRem !== defaults.radiusRem ? { radius: `${state.radiusRem}rem` } : {}),
    ...(state.density !== defaults.density ? { density: state.density } : {}),
    ...(state.font !== defaults.font ? { fonts: { sans: FONT_STACKS[state.font] } } : {}),
  };
}

export function ThemeEditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(loadState);
  const options = useMemo(() => toThemeOptions(state), [state]);
  const theme = useMemo(() => createTheme(options), [options]);

  // Apply the theme the way a consumer would: variables on the root element.
  useEffect(() => {
    const root = document.documentElement;
    for (const [name, value] of Object.entries(theme.style)) root.style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(theme.style)) root.style.removeProperty(name);
    };
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage blocked: the theme still applies for this page view.
    }
  }, [state]);

  const value = useMemo(
    () => ({ state, setState, options, theme, isDefault: Object.keys(theme.style).length === 0 }),
    [state, options, theme],
  );
  return <ThemeEditorContext.Provider value={value}>{children}</ThemeEditorContext.Provider>;
}

export function useThemeEditor(): ThemeEditorValue {
  const value = useContext(ThemeEditorContext);
  if (!value) throw new Error("useThemeEditor must be used inside <ThemeEditorProvider>");
  return value;
}

/** The editor's hue overrides, for colours that must be resolved outside CSS. */
export function useHueOverrides(): HueOverrides {
  const { options } = useThemeEditor();
  return options.hues ?? {};
}
