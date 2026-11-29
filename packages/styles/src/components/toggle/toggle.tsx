"use client";

import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface ToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "value" | "defaultValue" | "onChange"> {
  /** Controlled pressed state. */
  pressed?: boolean;
  /**
   * Initial pressed state when uncontrolled.
   * @default false
   */
  defaultPressed?: boolean;
  /** Called with the new pressed state when the user toggles it. */
  onPressedChange?: (pressed: boolean) => void;
  /** Identifies the toggle inside a ToggleGroup. Ignored outside one. */
  value?: string;
  /**
   * Visual style of the unpressed state. The pressed state is always filled.
   * @default "ghost"
   */
  variant?: "ghost" | "outline";
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}

/** A button that stays pressed or unpressed, for options such as bold, mute or favourite. */
export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(props, ref) {
  const {
    pressed,
    defaultPressed,
    onPressedChange,
    value,
    variant = "ghost",
    size = "md",
    className,
    ...rest
  } = useDefaults("Toggle", props);

  return (
    <BaseToggle
      ref={ref}
      className={cx("jp-toggle", className)}
      data-variant={variant}
      data-size={size}
      {...(pressed !== undefined ? { pressed } : {})}
      {...(defaultPressed !== undefined ? { defaultPressed } : {})}
      {...(value !== undefined ? { value } : {})}
      onPressedChange={(next) => onPressedChange?.(next)}
      {...rest}
    />
  );
});
