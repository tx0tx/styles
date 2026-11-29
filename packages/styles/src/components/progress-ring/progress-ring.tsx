import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

const VIEWBOX = 32;
const CENTER = VIEWBOX / 2;
// Stroke widths in viewBox units. The radius shrinks by half of it so the ring stays inside.
const STROKE_WIDTH = { thin: 2, regular: 3, thick: 5 };
// The circle declares pathLength so dash lengths read directly as percentages.
const PATH_LENGTH = 100;
const INDETERMINATE_ARC = 25;

export interface ProgressRingProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "role"> {
  /** Current value between `min` and `max`. Pass `null` when the amount of work is unknown. */
  value: number | null;
  /** Accessible name describing the task, for example "Uploading". Translate it for your locale. */
  label: string;
  /**
   * Value at which the ring is empty.
   * @default 0
   */
  min?: number;
  /**
   * Value at which the ring is full.
   * @default 100
   */
  max?: number;
  /** Text alternative for the current value, for example "3 of 5 files". Sets `aria-valuetext`. */
  valueText?: string;
  /**
   * Diameter of the ring.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Width of the ring stroke.
   * @default "regular"
   */
  thickness?: "thin" | "regular" | "thick";
  /**
   * Colour of the ring.
   * @default "accent"
   */
  tone?: "accent" | "neutral" | "success" | "warning" | "danger";
  /** Content centred inside the ring, such as the percentage. Not read separately by screen readers. */
  children?: ReactNode;
}

/** A circular progress indicator, determinate or indeterminate. */
export const ProgressRing = forwardRef<HTMLDivElement, ProgressRingProps>(function ProgressRing(
  {
    value,
    label,
    min = 0,
    max = 100,
    valueText,
    size = "md",
    thickness = "regular",
    tone = "accent",
    className,
    children,
    ...rest
  },
  ref,
) {
  const strokeWidth = STROKE_WIDTH[thickness];
  const radius = (VIEWBOX - strokeWidth) / 2;
  const indeterminate = value === null;
  const clamped = indeterminate ? min : Math.min(Math.max(value, min), max);
  const percent = ((clamped - min) / (max - min)) * PATH_LENGTH;

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : clamped}
      aria-valuetext={valueText}
      className={cx("jp-progress-ring", className)}
      data-size={size}
      data-tone={tone}
      data-indeterminate={indeterminate ? "" : undefined}
      {...rest}
    >
      <svg
        className="jp-progress-ring__svg"
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        aria-hidden="true"
      >
        <circle
          className="jp-progress-ring__track"
          cx={CENTER}
          cy={CENTER}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className="jp-progress-ring__indicator"
          cx={CENTER}
          cy={CENTER}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          pathLength={PATH_LENGTH}
          strokeDasharray={`${indeterminate ? INDETERMINATE_ARC : percent} ${PATH_LENGTH}`}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      </svg>
      {children ? <span className="jp-progress-ring__label">{children}</span> : null}
    </div>
  );
});
