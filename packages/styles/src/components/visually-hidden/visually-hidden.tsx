import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export type VisuallyHiddenProps = ComponentPropsWithoutRef<"span">;

/** Hides content visually but keeps it available to screen readers and in the tab order. */
export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  function VisuallyHidden({ className, ...rest }, ref) {
    return <span ref={ref} className={cx("jp-visually-hidden", className)} {...rest} />;
  },
);
