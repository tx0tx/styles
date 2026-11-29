"use client";

import { forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Alert, type AlertProps } from "../alert/alert.tsx";

export interface BannerProps extends Omit<AlertProps, "variant"> {
  /**
   * `soft` tints the background, `solid` fills with the tone colour.
   * @default "soft"
   */
  variant?: "soft" | "solid";
  /** A button or link shown after the message, such as "Learn more". */
  action?: ReactNode;
  /**
   * Keeps the banner at the top of the viewport while the page scrolls.
   * @default false
   */
  sticky?: boolean;
}

/** A full-width announcement at the top of a page or section. */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(props, ref) {
  const {
    variant = "soft",
    sticky = false,
    action,
    className,
    children,
    ...rest
  } = useDefaults("Banner", props);
  return (
    <Alert
      ref={ref}
      variant={variant}
      className={cx("jp-banner", className)}
      data-sticky={sticky ? "" : undefined}
      {...rest}
    >
      <div className="jp-banner__content">
        <div className="jp-banner__message">{children}</div>
        {action ? <div className="jp-banner__action">{action}</div> : null}
      </div>
    </Alert>
  );
});
