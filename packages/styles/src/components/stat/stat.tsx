import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "../../internal/icons.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";

export interface StatProps extends ComponentPropsWithoutRef<"div"> {
  /** Chart or other visual, such as a sparkline, shown beside the figures. Describe it elsewhere; it is hidden from assistive technology. */
  sparkline?: ReactNode;
}

/** A tile for one key figure: a label, a value, an optional trend and an optional sparkline. */
export const Stat = forwardRef<HTMLDivElement, StatProps>(function Stat(
  { sparkline, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("jp-stat", className)} {...rest}>
      <div className="jp-stat__body">{children}</div>
      {sparkline ? (
        <div className="jp-stat__sparkline" aria-hidden="true">
          {sparkline}
        </div>
      ) : null}
    </div>
  );
});

export interface StatLabelProps extends ComponentPropsWithoutRef<"p"> {}

/** Names the measurement, for example "Monthly revenue". */
export const StatLabel = forwardRef<HTMLParagraphElement, StatLabelProps>(function StatLabel(
  { className, ...rest },
  ref,
) {
  return <p ref={ref} className={cx("jp-stat__label", className)} {...rest} />;
});

export interface StatValueProps extends ComponentPropsWithoutRef<"p"> {}

/** The headline figure. */
export const StatValue = forwardRef<HTMLParagraphElement, StatValueProps>(function StatValue(
  { className, ...rest },
  ref,
) {
  return <p ref={ref} className={cx("jp-stat__value", className)} {...rest} />;
});

type StatDirection = "up" | "down" | "neutral";

const DEFAULT_DIRECTION_LABELS: Record<StatDirection, string> = {
  up: "Increased by",
  down: "Decreased by",
  neutral: "No change",
};

const DIRECTION_ICONS = { up: ArrowUpIcon, down: ArrowDownIcon, neutral: MinusIcon } as const;

export interface StatDeltaProps extends ComponentPropsWithoutRef<"span"> {
  /** Which way the figure moved. */
  direction: StatDirection;
  /**
   * Whether an increase is good news. Set false for costs, churn or latency so a fall reads as good.
   * @default true
   */
  positiveIsGood?: boolean;
  /**
   * Words read before the change, per direction. Translate them for non-English apps.
   * @default { up: "Increased by", down: "Decreased by", neutral: "No change" }
   */
  labels?: Partial<Record<StatDirection, string>>;
}

/** The change since the last period: an arrow, the amount, and a coloured good/bad cue. */
export const StatDelta = forwardRef<HTMLSpanElement, StatDeltaProps>(function StatDelta(
  { direction, positiveIsGood = true, labels, className, children, ...rest },
  ref,
) {
  const sentiment =
    direction === "neutral" ? "neutral" : (direction === "up") === positiveIsGood ? "good" : "bad";
  const Icon = DIRECTION_ICONS[direction];
  const label = labels?.[direction] ?? DEFAULT_DIRECTION_LABELS[direction];

  return (
    <span
      ref={ref}
      className={cx("jp-stat__delta", className)}
      data-direction={direction}
      data-sentiment={sentiment}
      {...rest}
    >
      <Icon className="jp-stat__delta-icon" />
      <VisuallyHidden>{label} </VisuallyHidden>
      {children}
    </span>
  );
});

export interface StatHelpProps extends ComponentPropsWithoutRef<"p"> {}

/** Context for the figure, such as the comparison period. */
export const StatHelp = forwardRef<HTMLParagraphElement, StatHelpProps>(function StatHelp(
  { className, ...rest },
  ref,
) {
  return <p ref={ref} className={cx("jp-stat__help", className)} {...rest} />;
});
