import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface CodeProps extends ComponentPropsWithoutRef<"code"> {}

/** Inline code: a command, identifier or file name within running text. */
export const Code = forwardRef<HTMLElement, CodeProps>(function Code({ className, ...rest }, ref) {
  return <code ref={ref} className={cx("jp-code", className)} {...rest} />;
});
