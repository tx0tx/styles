"use client";

import { type ComponentPropsWithoutRef, forwardRef, useId } from "react";
import { cx } from "../../internal/cx.ts";
import { MonitorIcon, MoonIcon, SunIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { type ThemeMode, useTheme } from "../../theme/theme-provider.tsx";

export interface ThemeToggleLabels {
  group: string;
  light: string;
  dark: string;
  auto: string;
}

const DEFAULT_LABELS: ThemeToggleLabels = {
  group: "Colour scheme",
  light: "Light",
  dark: "Dark",
  auto: "System",
};

const OPTIONS = [
  { mode: "light", Icon: SunIcon },
  { mode: "dark", Icon: MoonIcon },
  { mode: "auto", Icon: MonitorIcon },
] as const satisfies ReadonlyArray<{ mode: ThemeMode; Icon: typeof SunIcon }>;

export interface ThemeToggleProps extends Omit<ComponentPropsWithoutRef<"fieldset">, "children"> {
  /** Accessible names for the group and each option. Translate with the rest of the UI. */
  labels?: Partial<ThemeToggleLabels>;
  /**
   * Shows the option names next to the icons.
   * @default false
   */
  showLabels?: boolean;
}

/** Lets the visitor choose light, dark or the system setting. Needs a `ThemeProvider` above it. */
export const ThemeToggle = forwardRef<HTMLFieldSetElement, ThemeToggleProps>(
  function ThemeToggle(props, ref) {
    const { labels, showLabels = false, className, ...rest } = useDefaults("ThemeToggle", props);
    const { mode, setMode } = useTheme();
    const name = useId();
    const text = { ...DEFAULT_LABELS, ...labels };
    return (
      <fieldset ref={ref} className={cx("jp-mode-toggle", className)} {...rest}>
        <legend className="jp-mode-toggle__legend">{text.group}</legend>
        {OPTIONS.map(({ mode: option, Icon }) => (
          <label key={option} className="jp-mode-toggle__option" title={text[option]}>
            <input
              type="radio"
              className="jp-mode-toggle__input"
              name={name}
              value={option}
              checked={mode === option}
              onChange={() => setMode(option)}
            />
            <Icon />
            <span className={showLabels ? undefined : "jp-mode-toggle__sr"}>{text[option]}</span>
          </label>
        ))}
      </fieldset>
    );
  },
);
