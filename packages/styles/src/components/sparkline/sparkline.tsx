import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export type SparklineDirection = "up" | "down" | "flat";

export interface SparklineTrend {
  direction: SparklineDirection;
  first: number;
  last: number;
  min: number;
  max: number;
}

export interface SparklineProps
  extends Omit<ComponentPropsWithoutRef<"svg">, "children" | "color" | "width" | "height"> {
  /** The values to plot, oldest first. */
  data: ReadonlyArray<number>;
  /**
   * How the values are drawn.
   * @default "line"
   */
  variant?: "line" | "area" | "bar";
  /** What the numbers measure, e.g. "Daily signups". Starts the generated accessible name. */
  label: string;
  /**
   * Chart colour token (1 to 8) that paints the sparkline.
   * @default 1
   */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /**
   * Width in pixels.
   * @default 96
   */
  width?: number;
  /**
   * Height in pixels.
   * @default 28
   */
  height?: number;
  /**
   * BCP 47 locale for the numbers in the accessible name.
   * @default "en-US"
   */
  locale?: string;
  /**
   * Builds the accessible name from the label and the trend; the default reads like
   * "Daily signups, up from 12 to 48". Replace it to translate.
   */
  describe?: (label: string, trend: SparklineTrend, format: (value: number) => string) => string;
}

const STROKE_INSET = 2;
const BAR_GAP = 1;
const BAR_RADIUS = 1;
const FLAT_THRESHOLD = 1e-9;

function defaultDescribe(
  label: string,
  { direction, first, last }: SparklineTrend,
  format: (value: number) => string,
): string {
  if (direction === "flat") return `${label}, flat at ${format(last)}`;
  return `${label}, ${direction} from ${format(first)} to ${format(last)}`;
}

function trendOf(data: ReadonlyArray<number>): SparklineTrend {
  const first = data[0] ?? 0;
  const last = data[data.length - 1] ?? 0;
  const delta = last - first;
  return {
    direction: Math.abs(delta) <= FLAT_THRESHOLD ? "flat" : delta > 0 ? "up" : "down",
    first,
    last,
    min: data.length === 0 ? 0 : Math.min(...data),
    max: data.length === 0 ? 0 : Math.max(...data),
  };
}

/** A tiny inline chart with no axes, for showing the shape of a trend next to a number. */
export const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(function Sparkline(
  {
    data,
    variant = "line",
    label,
    color = 1,
    width = 96,
    height = 28,
    locale = "en-US",
    describe = defaultDescribe,
    className,
    ...rest
  },
  ref,
) {
  const trend = trendOf(data);
  const format = (value: number) => new Intl.NumberFormat(locale).format(value);
  const innerWidth = width - STROKE_INSET * 2;
  const innerHeight = height - STROKE_INSET * 2;
  const range = trend.max - trend.min;
  const yOf = (value: number) =>
    range === 0
      ? height / 2
      : STROKE_INSET + innerHeight - ((value - trend.min) / range) * innerHeight;
  const xOf = (index: number) =>
    data.length === 1 ? width / 2 : STROKE_INSET + (index / (data.length - 1)) * innerWidth;
  const points = data.map((value, index) => `${xOf(index).toFixed(2)},${yOf(value).toFixed(2)}`);
  const baseline = (index: number) => `${xOf(index).toFixed(2)},${height}`;
  const areaPath = `M${baseline(0)} L${points.join(" L")} L${baseline(data.length - 1)} Z`;
  const bars = data.map((value, id) => ({ id, top: yOf(value) }));
  const barWidth = Math.max((width - BAR_GAP * (data.length - 1)) / data.length, 1);

  return (
    <svg
      ref={ref}
      role="img"
      aria-label={describe(label, trend, format)}
      className={cx("jp-sparkline", className)}
      data-variant={variant}
      data-color={color}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      {...rest}
    >
      {variant === "bar" ? (
        bars.map((bar) => (
          <rect
            key={bar.id}
            className="jp-sparkline__bar"
            x={bar.id * (barWidth + BAR_GAP)}
            y={bar.top}
            width={barWidth}
            height={Math.max(height - bar.top, 1)}
            rx={BAR_RADIUS}
          />
        ))
      ) : (
        <>
          {variant === "area" && data.length > 1 ? (
            <path className="jp-sparkline__area" d={areaPath} />
          ) : null}
          <polyline className="jp-sparkline__line" points={points.join(" ")} />
        </>
      )}
    </svg>
  );
});
