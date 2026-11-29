import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface InputProps extends Omit<ComponentPropsWithoutRef<"input">, "size"> {
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /** The native `size` attribute (visible width in characters). */
  htmlSize?: number;
}

/** A single-line text field. Always pair it with a visible label. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", invalid = false, htmlSize, className, type = "text", ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      size={htmlSize}
      className={cx("jp-input", className)}
      data-size={size}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
});
