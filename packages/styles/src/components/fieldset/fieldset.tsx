import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface FieldsetProps extends ComponentPropsWithoutRef<"fieldset"> {
  /**
   * `plain` is spacing only; `boxed` draws a border around the group.
   * @default "plain"
   */
  variant?: "plain" | "boxed";
}

/** Groups related fields under one FieldsetLegend. A native `disabled` disables every native control inside. */
export const Fieldset = forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(
  { variant = "plain", className, ...rest },
  ref,
) {
  return (
    <fieldset ref={ref} className={cx("jp-fieldset", className)} data-variant={variant} {...rest} />
  );
});

export interface FieldsetLegendProps extends ComponentPropsWithoutRef<"legend"> {
  /**
   * Hides the legend visually while keeping it for screen readers.
   * @default false
   */
  visuallyHidden?: boolean;
}

/** Names the group. Render it as the first child of the Fieldset. */
export const FieldsetLegend = forwardRef<HTMLLegendElement, FieldsetLegendProps>(
  function FieldsetLegend({ visuallyHidden = false, className, ...rest }, ref) {
    return (
      <legend
        ref={ref}
        className={cx("jp-fieldset__legend", className)}
        data-visually-hidden={visuallyHidden ? "" : undefined}
        {...rest}
      />
    );
  },
);
