"use client";

import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { useFieldBinding } from "../field/field.tsx";

export interface TextareaProps extends ComponentPropsWithoutRef<"textarea"> {
  /**
   * Text size and padding, matching Input's sizes.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Which directions the user can drag the resize handle. Ignored when `autoGrow` is set.
   * @default "vertical"
   */
  resize?: "none" | "vertical" | "horizontal" | "both";
  /**
   * Grows with its content using CSS `field-sizing: content`, up to `max-height` if you set one.
   * Browsers without `field-sizing` support keep a fixed height and scroll.
   * @default false
   */
  autoGrow?: boolean;
}

/** A multi-line text field. Always pair it with a visible label. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(props, ref) {
    const {
      size = "md",
      invalid,
      resize = "vertical",
      autoGrow = false,
      className,
      id,
      disabled,
      required,
      rows = 3,
      "aria-describedby": describedBy,
      ...rest
    } = useDefaults("Textarea", props);
    const field = useFieldBinding({
      id,
      "aria-describedby": describedBy,
      invalid,
      disabled,
      required,
    });

    return (
      <textarea
        ref={ref}
        id={field.id}
        rows={rows}
        disabled={field.disabled}
        required={field.required}
        aria-describedby={field["aria-describedby"]}
        aria-invalid={field.invalid || undefined}
        className={cx("jp-textarea", className)}
        data-size={size}
        data-resize={resize}
        data-auto-grow={autoGrow ? "" : undefined}
        {...rest}
      />
    );
  },
);
