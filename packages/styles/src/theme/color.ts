/** Minimal OKLCH maths: enough to resolve tokens to sRGB and score WCAG contrast. */

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

type Rgb = readonly [r: number, g: number, b: number];

const GAMUT_EPSILON = 1e-4;
const GAMUT_SEARCH_STEPS = 24;
const WCAG_FLARE = 0.05;

function oklchToLinearSrgb({ l, c, h }: Oklch): Rgb {
  const radians = (h * Math.PI) / 180;
  const a = c * Math.cos(radians);
  const b = c * Math.sin(radians);
  const lRoot = l + 0.3963377774 * a + 0.2158037573 * b;
  const mRoot = l - 0.1055613458 * a - 0.0638541728 * b;
  const sRoot = l - 0.0894841775 * a - 1.291485548 * b;
  const lCone = lRoot ** 3;
  const mCone = mRoot ** 3;
  const sCone = sRoot ** 3;
  return [
    4.0767416621 * lCone - 3.3077115913 * mCone + 0.2309699292 * sCone,
    -1.2684380046 * lCone + 2.6097574011 * mCone - 0.3413193965 * sCone,
    -0.0041960863 * lCone - 0.7034186147 * mCone + 1.707614701 * sCone,
  ];
}

function inGamut(rgb: Rgb): boolean {
  return rgb.every((channel) => channel >= -GAMUT_EPSILON && channel <= 1 + GAMUT_EPSILON);
}

/** Reduces chroma until the colour fits sRGB, keeping lightness and hue (CSS Color 4 style). */
function toGamutLinearSrgb(color: Oklch): Rgb {
  const direct = oklchToLinearSrgb(color);
  if (inGamut(direct)) return direct;
  let low = 0;
  let high = color.c;
  for (let step = 0; step < GAMUT_SEARCH_STEPS; step++) {
    const mid = (low + high) / 2;
    if (inGamut(oklchToLinearSrgb({ ...color, c: mid }))) low = mid;
    else high = mid;
  }
  return oklchToLinearSrgb({ ...color, c: low });
}

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function encodeSrgb(linear: number): number {
  const value = clampUnit(linear);
  return value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
}

export function oklchToHex(color: Oklch): string {
  const channels = toGamutLinearSrgb(color).map((channel) =>
    Math.round(encodeSrgb(channel) * 255)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${channels.join("")}`;
}

export function relativeLuminance(color: Oklch): number {
  const [r, g, b] = toGamutLinearSrgb(color).map(clampUnit) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function decodeSrgb(encoded: number): number {
  return encoded <= 0.04045 ? encoded / 12.92 : ((encoded + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a `#rgb` or `#rrggbb` colour, or `undefined` if it is not hex. */
export function hexLuminance(hex: string): number | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) return undefined;
  const digits =
    match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  const [r, g, b] = [0, 2, 4].map((offset) =>
    decodeSrgb(Number.parseInt(digits.slice(offset, offset + 2), 16) / 255),
  );
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** WCAG 2.x contrast ratio between two relative luminances. */
export function luminanceContrast(first: number, second: number): number {
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + WCAG_FLARE) / (darker + WCAG_FLARE);
}

/** WCAG 2.x contrast ratio, from 1 (none) to 21 (black on white). */
export function contrastRatio(a: Oklch, b: Oklch): number {
  return luminanceContrast(relativeLuminance(a), relativeLuminance(b));
}

export function formatOklch({ l, c, h }: Oklch): string {
  return `oklch(${round(l)} ${round(c)} ${round(h)})`;
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
