import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface LeadProps extends ComponentPropsWithoutRef<"p"> {}

/** A larger introductory paragraph that opens a page or section. */
export const Lead = forwardRef<HTMLParagraphElement, LeadProps>(function Lead(
  { className, ...rest },
  ref,
) {
  return <p ref={ref} className={cx("jp-lead", className)} {...rest} />;
});
