import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface ProseProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Base text size. Headings and spacing scale from it.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}

/** Styles raw HTML children such as rendered markdown for long-form reading. */
export const Prose = forwardRef<HTMLDivElement, ProseProps>(function Prose(
  { size = "md", className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-prose", className)} data-size={size} {...rest} />;
});
