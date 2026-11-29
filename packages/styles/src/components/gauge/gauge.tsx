import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export type GaugeTone = "success" | "warning" | "danger" | "info";

export interface GaugeThreshold {
  /** Upper bound of this zone; the zone runs from the previous bound (or `min`) up to here. */
  upTo: number;
  /** Status colour of the zone. */
  tone: GaugeTone;
  /** Status in words, announced with the value and shown under it, e.g. "Healthy". */
  label?: string;
}

export interface GaugeProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The current value. Clamped to the range for drawing; announced as given. */
  value: number;
  /**
   * Lowest value on the scale.
   * @default 0
   */
  min?: number;
  /**
   * Highest value on the scale.
   * @default 100
   */
  max?: number;
  /** Zones in ascending order of `upTo`. The zone holding the value colours the arc. */
  thresholds?: ReadonlyArray<GaugeThreshold>;
  /** What is being measured, e.g. "CPU usage". It is the accessible name of the meter. */
  label: string;
  /**
   * BCP 47 locale for formatting the value.
   * @default "en-US"
   */
  locale?: string;
  /** Formats the value shown and announced. Defaults to `Intl.NumberFormat`. */
  formatValue?: (value: number) => string;
}

const VIEW_WIDTH = 200;
const VIEW_HEIGHT = 120;
const CENTER_X = 100;
const CENTER_Y = 100;
const RADIUS = 80;
const VALUE_BASELINE = 98;
const STATUS_BASELINE = 116;

/** Point on the arc at `fraction` of the way from the left end to the right end. */
function arcPoint(fraction: number): string {
  const angle = Math.PI + fraction * Math.PI;
  const x = CENTER_X + RADIUS * Math.cos(angle);
  const y = CENTER_Y + RADIUS * Math.sin(angle);
  return `${x.toFixed(3)} ${y.toFixed(3)}`;
}

function arcPath(from: number, to: number): string {
  return `M ${arcPoint(from)} A ${RADIUS} ${RADIUS} 0 0 1 ${arcPoint(to)}`;
}

/** A semicircular meter for one value against a range, with status zones. */
export const Gauge = forwardRef<HTMLDivElement, GaugeProps>(function Gauge(
  {
    value,
    min = 0,
    max = 100,
    thresholds = [],
    label,
    locale = "en-US",
    formatValue,
    className,
    ...rest
  },
  ref,
) {
  const format = formatValue ?? ((n: number) => new Intl.NumberFormat(locale).format(n));
  const span = max - min;
  const fractionOf = (n: number) => (span === 0 ? 0 : Math.min(Math.max((n - min) / span, 0), 1));
  const zones = thresholds.map((zone, index) => ({
    ...zone,
    start: fractionOf(index === 0 ? min : (thresholds[index - 1]?.upTo ?? min)),
    end: fractionOf(zone.upTo),
  }));
  const current = zones.find((zone) => value <= zone.upTo) ?? zones[zones.length - 1];
  const valueText = format(value);
  const announced = current?.label ? `${valueText}, ${current.label}` : valueText;
  const fill = fractionOf(value);

  return (
    // biome-ignore lint/a11y/useSemanticElements: a native meter cannot contain the SVG arc it draws
    <div
      ref={ref}
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={announced}
      className={cx("jp-gauge", className)}
      data-tone={current?.tone}
      {...rest}
    >
      <svg
        className="jp-gauge__svg"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        aria-hidden="true"
        focusable="false"
      >
        <path className="jp-gauge__track" d={arcPath(0, 1)} />
        {zones.map((zone) => (
          <path
            key={zone.upTo}
            className="jp-gauge__zone"
            data-tone={zone.tone}
            d={arcPath(zone.start, zone.end)}
          />
        ))}
        {fill > 0 ? <path className="jp-gauge__fill" d={arcPath(0, fill)} /> : null}
        <text className="jp-gauge__value" x={CENTER_X} y={VALUE_BASELINE} textAnchor="middle">
          {valueText}
        </text>
        {current?.label ? (
          <text className="jp-gauge__status" x={CENTER_X} y={STATUS_BASELINE} textAnchor="middle">
            {current.label}
          </text>
        ) : null}
      </svg>
    </div>
  );
});
