import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface MeterProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The measured value. Clamped to the range for drawing and for `aria-valuenow`. */
  value: number;
  /**
   * Value at which the bar is empty. With `scale="log"` it must be above 0.
   * @default 0
   */
  min?: number;
  /**
   * Value at which the bar is full. With `scale="log"` it must be above 0.
   * @default 1
   */
  max?: number;
  /**
   * How the value maps onto the bar. `"log"` places it on a base-10 logarithmic scale between
   * `min` and `max`, so amounts that span orders of magnitude stay comparable.
   * @default "linear"
   */
  scale?: "linear" | "log";
  /**
   * Colour of the bar.
   * @default "neutral"
   */
  tone?: "neutral" | "positive" | "negative" | "warning";
  /**
   * Bar thickness.
   * @default "md"
   */
  size?: "sm" | "md";
  /** What is being measured, e.g. "Purchase size". It is the accessible name of the meter. */
  label: string;
  /** The value in words for assistive technology, e.g. "$1.2M". Defaults to the number. */
  valueText?: string;
}

/**
 * Where `value` falls between `min` and `max`, from 0 (empty) to 1 (full). A value outside the
 * range is clamped; a non-finite value, an empty range or an unusable logarithmic range gives 0.
 */
export function meterFraction(
  value: number,
  min: number,
  max: number,
  scale: "linear" | "log" = "linear",
): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return 0;
  }
  if (scale === "log") {
    if (min <= 0 || value <= 0) return 0;
    const fraction = (Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
    return Math.min(Math.max(fraction, 0), 1);
  }
  return Math.min(Math.max((value - min) / (max - min), 0), 1);
}

const PERCENT = 100;
const PERCENT_DECIMALS = 2;

/** A small inline bar showing how large one value is within a range. */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  {
    value,
    min = 0,
    max = 1,
    scale = "linear",
    tone = "neutral",
    size = "md",
    label,
    valueText,
    className,
    ...rest
  },
  ref,
) {
  const fraction = meterFraction(value, min, max, scale);
  const now = Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a native meter cannot be styled across browsers
    <div
      ref={ref}
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={valueText}
      className={cx("jp-meter", className)}
      data-size={size}
      data-tone={tone}
      {...rest}
    >
      <span
        className="jp-meter__fill"
        style={{ inlineSize: `${(fraction * PERCENT).toFixed(PERCENT_DECIMALS)}%` }}
      />
    </div>
  );
});
