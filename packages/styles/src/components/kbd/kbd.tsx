import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface KbdProps extends ComponentPropsWithoutRef<"kbd"> {}

/** A keyboard key. Compose several for a shortcut such as Cmd + K. */
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({ className, ...rest }, ref) {
  return <kbd ref={ref} className={cx("jp-kbd", className)} {...rest} />;
});
