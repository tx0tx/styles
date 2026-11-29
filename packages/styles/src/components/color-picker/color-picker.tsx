"use client";

import { Popover } from "@base-ui/react/popover";
import {
  type CSSProperties,
  forwardRef,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Input } from "../input/input.tsx";

export interface ColorPickerLabels {
  /** Accessible name of the popup. */
  popup: string;
  /** Accessible name of the saturation and lightness area. */
  area: string;
  /** Spoken value of the area, built from saturation and lightness in percent. */
  areaValue: (saturation: number, lightness: number) => string;
  /** Accessible name of the hue slider. */
  hue: string;
  /** Accessible name of the hex input. */
  hex: string;
  /** Accessible name of the group of preset swatches. */
  presets: string;
}

export interface ColorPickerProps {
  /** Controlled colour as a hex string such as `"#3b82f6"`. */
  value?: string;
  /** Initial colour when uncontrolled. */
  defaultValue?: string;
  /** Called with a six-digit lowercase hex string whenever the colour changes. */
  onValueChange?: (value: string) => void;
  /** Hex colours offered as one-click swatches under the controls. */
  presets?: string[];
  /**
   * Strings the picker supplies itself. Override any of them to translate.
   * @default English
   */
  labels?: Partial<ColorPickerLabels>;
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: shows the danger border. Link the error text with `aria-describedby`.
   * @default false
   */
  invalid?: boolean;
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /** Id of the trigger, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the picker. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the trigger. */
  className?: string;
  /**
   * Element the popup is rendered into. Pass one inside a themed subtree so the popup inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

interface Color {
  hsl: Hsl;
  hex: string;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

const DEFAULT_COLOR = "#3b82f6";
const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const MAX_HUE = 360;
const MAX_PERCENT = 100;
const FINE_STEP = 1;
const COARSE_STEP = 10;
const HEX_RADIX = 16;
const BYTE_MAX = 255;

const DEFAULT_LABELS: ColorPickerLabels = {
  popup: "Color picker",
  area: "Saturation and lightness",
  areaValue: (saturation, lightness) => `Saturation ${saturation}%, lightness ${lightness}%`,
  hue: "Hue",
  hex: "Hex color",
  presets: "Preset colors",
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Returns `#rrggbb` for a valid 3 or 6 digit hex string, or `null`. */
function normalizeHex(input: string): string | null {
  const match = HEX_PATTERN.exec(input.trim());
  const digits = match?.[1];
  if (!digits) return null;
  const full = digits.length === 3 ? [...digits].map((digit) => digit + digit).join("") : digits;
  return `#${full.toLowerCase()}`;
}

function hexToHsl(hex: string): Hsl {
  const normalized = normalizeHex(hex) ?? DEFAULT_COLOR;
  const channel = (start: number) =>
    Number.parseInt(normalized.slice(start, start + 2), HEX_RADIX) / BYTE_MAX;
  const [r, g, b] = [channel(1), channel(3), channel(5)] as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  return {
    h: Math.round((hue * 60 + MAX_HUE) % MAX_HUE),
    s: Math.round(saturation * MAX_PERCENT),
    l: Math.round(lightness * MAX_PERCENT),
  };
}

function hslToHex({ h, s, l }: Hsl): string {
  const saturation = s / MAX_PERCENT;
  const lightness = l / MAX_PERCENT;
  const chroma = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number) => {
    const k = (offset + h / 30) % 12;
    const value = lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * BYTE_MAX)
      .toString(HEX_RADIX)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function colorFromHex(hex: string): Color {
  return { hex, hsl: hexToHsl(hex) };
}

/** Maps a pointer position to 0..1 along each axis of the element it is over. */
function pointerRatio(event: PointerEvent<HTMLElement>): { x: number; y: number } {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: rect.width === 0 ? 0 : clamp((event.clientX - rect.left) / rect.width, 0, 1),
    y: rect.height === 0 ? 0 : clamp((event.clientY - rect.top) / rect.height, 0, 1),
  };
}

function dragHandlers(onMove: (ratio: { x: number; y: number }) => void) {
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      event.currentTarget.setPointerCapture?.(event.pointerId);
      event.currentTarget.focus();
      onMove(pointerRatio(event));
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (event.buttons === 1) onMove(pointerRatio(event));
    },
  };
}

function stepFor(event: KeyboardEvent): number {
  return event.shiftKey ? COARSE_STEP : FINE_STEP;
}

/** A swatch button that opens a popup for choosing a colour by area, hue slider, hex code or preset. */
export const ColorPicker = forwardRef<HTMLButtonElement, ColorPickerProps>(
  function ColorPicker(props, ref) {
    const {
      value,
      defaultValue = DEFAULT_COLOR,
      onValueChange,
      presets,
      labels: labelOverrides,
      size = "md",
      invalid = false,
      disabled = false,
      id,
      className,
      container,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    } = useDefaults("ColorPicker", props);
    const labels = { ...DEFAULT_LABELS, ...labelOverrides };

    // The exact hex is kept beside the HSL because HSL rounds, and a grey has no hue to recover.
    const [state, setState] = useState(() =>
      colorFromHex(normalizeHex(value ?? defaultValue) ?? DEFAULT_COLOR),
    );
    const [draft, setDraft] = useState<string | null>(null);
    const controlledHex = value !== undefined ? normalizeHex(value) : null;
    const color =
      controlledHex && controlledHex !== state.hex ? colorFromHex(controlledHex) : state;
    const current = color.hsl;
    const hex = color.hex;

    function commit(next: Color) {
      setState(next);
      setDraft(null);
      if (next.hex !== hex) onValueChange?.(next.hex);
    }

    function update(next: Hsl) {
      commit({ hsl: next, hex: hslToHex(next) });
    }

    function onAreaKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      const step = stepFor(event);
      const moves: Record<string, Hsl | undefined> = {
        ArrowLeft: { ...current, s: clamp(current.s - step, 0, MAX_PERCENT) },
        ArrowRight: { ...current, s: clamp(current.s + step, 0, MAX_PERCENT) },
        ArrowUp: { ...current, l: clamp(current.l + step, 0, MAX_PERCENT) },
        ArrowDown: { ...current, l: clamp(current.l - step, 0, MAX_PERCENT) },
        PageUp: { ...current, l: clamp(current.l + COARSE_STEP, 0, MAX_PERCENT) },
        PageDown: { ...current, l: clamp(current.l - COARSE_STEP, 0, MAX_PERCENT) },
        Home: { ...current, s: 0 },
        End: { ...current, s: MAX_PERCENT },
      };
      const next = moves[event.key];
      if (!next) return;
      event.preventDefault();
      update(next);
    }

    function onHueKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      const step = stepFor(event);
      const moves: Record<string, number | undefined> = {
        ArrowLeft: current.h - step,
        ArrowDown: current.h - step,
        ArrowRight: current.h + step,
        ArrowUp: current.h + step,
        PageDown: current.h - COARSE_STEP,
        PageUp: current.h + COARSE_STEP,
        Home: 0,
        End: MAX_HUE,
      };
      const next = moves[event.key];
      if (next === undefined) return;
      event.preventDefault();
      update({ ...current, h: clamp(next, 0, MAX_HUE) });
    }

    const hexText = draft ?? hex;
    const hexInvalid = draft !== null && normalizeHex(draft) === null;
    const hueStyle = { "--jp-color-picker-hue": `${current.h}` } as CSSProperties;

    return (
      <Popover.Root>
        <Popover.Trigger
          ref={ref}
          id={id}
          disabled={disabled}
          className={cx("jp-color-picker", className)}
          data-size={size}
          data-invalid={invalid || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
        >
          <span className="jp-color-picker__swatch" style={{ background: hex }} />
          <span className="jp-color-picker__value">{hex}</span>
          <ChevronDownIcon className="jp-color-picker__icon" />
        </Popover.Trigger>
        <Popover.Portal {...(container ? { container } : {})}>
          <Popover.Positioner className="jp-color-picker__positioner" sideOffset={4} align="start">
            <Popover.Popup className="jp-color-picker__popup" aria-label={labels.popup}>
              <div className="jp-color-picker__controls" style={hueStyle}>
                <div
                  className="jp-color-picker__area"
                  role="slider"
                  tabIndex={0}
                  aria-label={labels.area}
                  aria-valuemin={0}
                  aria-valuemax={MAX_PERCENT}
                  aria-valuenow={current.s}
                  aria-valuetext={labels.areaValue(current.s, current.l)}
                  onKeyDown={onAreaKeyDown}
                  {...dragHandlers(({ x, y }) =>
                    update({
                      ...current,
                      s: Math.round(x * MAX_PERCENT),
                      l: Math.round((1 - y) * MAX_PERCENT),
                    }),
                  )}
                >
                  <span
                    className="jp-color-picker__area-thumb"
                    style={{
                      insetInlineStart: `${current.s}%`,
                      insetBlockStart: `${MAX_PERCENT - current.l}%`,
                    }}
                  />
                </div>
                <div
                  className="jp-color-picker__hue"
                  role="slider"
                  tabIndex={0}
                  aria-label={labels.hue}
                  aria-valuemin={0}
                  aria-valuemax={MAX_HUE}
                  aria-valuenow={current.h}
                  onKeyDown={onHueKeyDown}
                  {...dragHandlers(({ x }) => update({ ...current, h: Math.round(x * MAX_HUE) }))}
                >
                  <span
                    className="jp-color-picker__hue-thumb"
                    style={{ insetInlineStart: `${(current.h / MAX_HUE) * MAX_PERCENT}%` }}
                  />
                </div>
              </div>
              <Input
                size="sm"
                value={hexText}
                invalid={hexInvalid}
                aria-label={labels.hex}
                spellCheck={false}
                autoComplete="off"
                onChange={(event) => {
                  const text = event.target.value;
                  const normalized = normalizeHex(text);
                  if (normalized) commit(colorFromHex(normalized));
                  // Keep what was typed until blur so "#fff" is not rewritten under the cursor.
                  setDraft(text);
                }}
                onBlur={() => setDraft(null)}
              />
              {presets && presets.length > 0 && (
                // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics and default styling this group does not want
                <div className="jp-color-picker__presets" role="group" aria-label={labels.presets}>
                  {presets.map((preset) => {
                    const presetHex = normalizeHex(preset);
                    if (!presetHex) return null;
                    return (
                      <button
                        key={presetHex}
                        type="button"
                        className="jp-color-picker__preset"
                        style={{ background: presetHex }}
                        aria-label={presetHex}
                        aria-pressed={presetHex === hex}
                        onClick={() => commit(colorFromHex(presetHex))}
                      />
                    );
                  })}
                </div>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  },
);
