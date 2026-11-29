"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface ProgressProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "defaultValue"> {
  /** Current value between `min` and `max`. Pass `null` when the amount of work is unknown. */
  value: number | null;
  /**
   * Value at which the bar is empty.
   * @default 0
   */
  min?: number;
  /**
   * Value at which the bar is full.
   * @default 100
   */
  max?: number;
  /** Visible label naming the task. Without it, pass `aria-label`. */
  label?: ReactNode;
  /**
   * Shows the formatted value next to the label.
   * @default false
   */
  showValue?: boolean;
  /** Options for `Intl.NumberFormat`, used for the visible and the announced value. */
  format?: Intl.NumberFormatOptions;
  /** Locale used to format the value. Defaults to the runtime locale. */
  locale?: Intl.LocalesArgument;
  /**
   * Bar thickness.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Colour of the bar.
   * @default "accent"
   */
  tone?: "accent" | "neutral" | "success" | "warning" | "danger";
}

/** A bar showing how far a long-running task has got, or that it is still working. */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(props, ref) {
  const {
    value,
    min,
    max,
    label,
    showValue = false,
    format,
    locale,
    size = "md",
    tone = "accent",
    className,
    ...rest
  } = useDefaults("Progress", props);
  return (
    <BaseProgress.Root
      ref={ref}
      value={value}
      {...(min !== undefined ? { min } : {})}
      {...(max !== undefined ? { max } : {})}
      {...(format !== undefined ? { format } : {})}
      {...(locale !== undefined ? { locale } : {})}
      className={cx("jp-progress", className)}
      data-size={size}
      data-tone={tone}
      {...rest}
    >
      {label ? (
        <BaseProgress.Label className="jp-progress__label">{label}</BaseProgress.Label>
      ) : null}
      {showValue && value !== null ? <BaseProgress.Value className="jp-progress__value" /> : null}
      <BaseProgress.Track className="jp-progress__track">
        <BaseProgress.Indicator className="jp-progress__indicator" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
});
