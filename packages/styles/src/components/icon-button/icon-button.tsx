"use client";

import { forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button, type ButtonProps } from "../button/button.tsx";

export interface IconButtonProps
  extends Omit<
    ButtonProps,
    "variant" | "startIcon" | "endIcon" | "fullWidth" | "render" | "aria-label" | "children"
  > {
  /** Accessible name. Required because the button shows no text. Describe the action, not the icon. */
  "aria-label": string;
  /** The icon. Give it `aria-hidden`; the library icons already do. */
  children: ReactNode;
  /**
   * Visual weight. `link` is not offered because a link has no square footprint.
   * @default "ghost"
   */
  variant?: "solid" | "soft" | "outline" | "ghost";
  /**
   * Corner style: rounded square or circle.
   * @default "square"
   */
  shape?: "square" | "round";
}

/** A button that shows one icon and no text. It is Button with a square footprint. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(props, ref) {
    const {
      variant = "ghost",
      shape = "square",
      loading = false,
      className,
      children,
      ...rest
    } = useDefaults("IconButton", props);

    return (
      <Button
        ref={ref}
        variant={variant}
        loading={loading}
        className={cx("jp-icon-button", className)}
        data-shape={shape}
        {...rest}
      >
        {loading ? null : children}
      </Button>
    );
  },
);
