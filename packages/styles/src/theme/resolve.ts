import {
  CHART_COLORS,
  HUES,
  type HueName,
  RAMP_CHROMA,
  RAMP_LIGHTNESS,
  type RampStep,
  rampChroma,
  rampLightness,
  SEMANTIC_COLORS,
} from "../tokens/definitions.ts";
import type { Oklch } from "./color.ts";

export type Scheme = "light" | "dark";

export interface HueOverride {
  hue?: number;
  chroma?: number;
}
export type HueOverrides = Partial<Record<HueName, HueOverride>>;

/** Resolves a ramp reference such as `accent-600` to a concrete colour. */
export function resolveRamp(ref: string, overrides: HueOverrides = {}): Oklch {
  const separator = ref.lastIndexOf("-");
  const name = ref.slice(0, separator) as HueName;
  const step = Number(ref.slice(separator + 1)) as RampStep;
  const base = HUES[name];
  const override = overrides[name] ?? {};
  return {
    l: rampLightness(name, step),
    c: rampChroma(name, step) * (override.chroma ?? base.chroma),
    h: override.hue ?? base.hue,
  };
}

/** Resolves a semantic colour token such as `accent-fg` for one scheme. */
export function resolveSemantic(name: string, scheme: Scheme, overrides: HueOverrides = {}): Oklch {
  const token = SEMANTIC_COLORS[name];
  if (!token) throw new Error(`unknown semantic colour "${name}"`);
  return resolveRamp(token.value[scheme === "light" ? 0 : 1], overrides);
}

export function resolveChart(index: number, scheme: Scheme): Oklch {
  const entry = CHART_COLORS[index];
  if (!entry) throw new Error(`unknown chart colour ${index + 1}`);
  const [hue, light, dark] = entry;
  const step = scheme === "light" ? light : dark;
  return { l: RAMP_LIGHTNESS[step], c: RAMP_CHROMA[step], h: hue };
}
