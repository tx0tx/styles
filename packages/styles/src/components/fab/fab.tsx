"use client";

import { forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button, type ButtonProps } from "../button/button.tsx";

export interface FabProps
  extends Omit<
    ButtonProps,
    | "variant"
    | "size"
    | "loading"
    | "fullWidth"
    | "startIcon"
    | "endIcon"
    | "render"
    | "children"
    | "aria-label"
  > {
  /** The icon. Give it `aria-hidden`; the library icons already do. */
  icon: ReactNode;
  /**
   * What the button does. Shown as text when `extended`, otherwise used as the accessible name.
   * Required so the button always has a name.
   */
  label: string;
  /**
   * Shows the label next to the icon, turning the circle into a pill.
   * @default false
   */
  extended?: boolean;
  /**
   * Fill style.
   * @default "solid"
   */
  variant?: "solid" | "soft";
  /**
   * Button height.
   * @default "lg"
   */
  size?: "md" | "lg";
  /**
   * Fixed corner of the viewport, in logical terms so it flips in right-to-left layouts.
   * `static` leaves it in normal flow for you to position.
   * @default "bottom-end"
   */
  position?: "bottom-end" | "bottom-start" | "top-end" | "top-start" | "static";
}

/** A prominent floating button for the single main action of a screen. */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(function Fab(props, ref) {
  const {
    icon,
    label,
    extended = false,
    variant = "solid",
    size = "lg",
    position = "bottom-end",
    className,
    ...rest
  } = useDefaults("Fab", props);

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      startIcon={icon}
      aria-label={extended ? undefined : label}
      className={cx("jp-fab", className)}
      data-position={position}
      data-extended={extended ? "" : undefined}
      {...rest}
    >
      {extended ? label : null}
    </Button>
  );
});
