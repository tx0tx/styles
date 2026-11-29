import type { IChartApi } from "lightweight-charts";
import { ColorType } from "lightweight-charts";

/** Canvas cannot read CSS variables, so each token is resolved to a concrete colour. */
export interface CandlestickPalette {
  text: string;
  grid: string;
  scaleBorder: string;
  crosshair: string;
  crosshairLabel: string;
  up: string;
  down: string;
  upVolume: string;
  downVolume: string;
  fontFamily: string;
}

type ChartOptionsPatch = Parameters<IChartApi["applyOptions"]>[0];

const VOLUME_SHARE = "45%";

/** Without a 2D canvas (some locked-down browsers, jsdom) there is nothing to draw on. */
export function canvasAvailable(): boolean {
  return document.createElement("canvas").getContext("2d") !== null;
}

/**
 * Resolves any CSS colour (including var(), light-dark() and color-mix()) for the element's
 * scheme by letting the browser compute it, then flattens it to rgba() because the canvas
 * renderer parses only simple colour syntaxes.
 */
function resolveColor(host: HTMLElement, value: string): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  host.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return computed;
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = computed;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = context.getImageData(0, 0, 1, 1).data;
  return `rgba(${red}, ${green}, ${blue}, ${(alpha / 255).toFixed(3)})`;
}

export function readPalette(host: HTMLElement): CandlestickPalette {
  const color = (token: string) => resolveColor(host, `var(${token})`);
  const translucent = (token: string) =>
    resolveColor(host, `color-mix(in oklch, var(${token}) ${VOLUME_SHARE}, transparent)`);
  return {
    text: color("--jp-color-fg-muted"),
    grid: color("--jp-color-border"),
    scaleBorder: color("--jp-color-border-strong"),
    crosshair: color("--jp-color-fg-subtle"),
    crosshairLabel: color("--jp-color-fg-muted"),
    up: color("--jp-color-success"),
    down: color("--jp-color-danger"),
    upVolume: translucent("--jp-color-success"),
    downVolume: translucent("--jp-color-danger"),
    fontFamily: getComputedStyle(host).fontFamily,
  };
}

export function chartOptions(palette: CandlestickPalette): ChartOptionsPatch {
  const crosshairLine = { color: palette.crosshair, labelBackgroundColor: palette.crosshairLabel };
  return {
    layout: {
      background: { type: ColorType.Solid, color: "rgba(0, 0, 0, 0)" },
      textColor: palette.text,
      fontFamily: palette.fontFamily,
    },
    grid: { vertLines: { color: palette.grid }, horzLines: { color: palette.grid } },
    crosshair: { vertLine: crosshairLine, horzLine: crosshairLine },
    rightPriceScale: { borderColor: palette.scaleBorder },
    timeScale: { borderColor: palette.scaleBorder },
  };
}

/** Up candles are hollow and down ones filled, so direction survives red-green colour blindness. */
export function candleOptions(palette: CandlestickPalette) {
  return {
    upColor: "rgba(0, 0, 0, 0)",
    downColor: palette.down,
    borderUpColor: palette.up,
    borderDownColor: palette.down,
    wickUpColor: palette.up,
    wickDownColor: palette.down,
  };
}

/**
 * Calls `onChange` when something that can change the resolved colours does: a theme attribute,
 * class or inline style on the element or any ancestor, or the system colour scheme.
 * Returns the function that stops listening.
 */
export function watchColorScheme(host: HTMLElement, onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  for (let node: HTMLElement | null = host; node; node = node.parentElement) {
    observer.observe(node, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
  }
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onChange);
  };
}
