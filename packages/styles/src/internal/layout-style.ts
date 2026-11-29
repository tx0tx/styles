import type { CSSProperties } from "react";

/** Step names of the `--jp-space-*` tokens. */
export type SpaceStep =
  | "0"
  | "0.5"
  | "1"
  | "1.5"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "8"
  | "10"
  | "12"
  | "16"
  | "20"
  | "24"
  | "32";

/** Token reference for a space step, e.g. `"1.5"` becomes `var(--jp-space-1-5)`. */
export function spaceVar(step: SpaceStep): string {
  return `var(--jp-space-${step.replace(".", "-")})`;
}

export type CustomProperties = Record<`--${string}`, string | number | undefined>;

/** Merges custom properties into a style object; the caller's own style wins. */
export function withCustomProperties(
  properties: CustomProperties,
  style: CSSProperties | undefined,
): CSSProperties {
  const defined = Object.entries(properties).filter(([, value]) => value !== undefined);
  return { ...Object.fromEntries(defined), ...style };
}
