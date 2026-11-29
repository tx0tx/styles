"use client";

import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { useFieldBinding } from "../field/field.tsx";

export interface RadioGroupProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** The Radio elements. */
  children?: ReactNode;
  /** Controlled selected value. */
  value?: string;
  /** Initially selected value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value when the user selects a radio. */
  onValueChange?: (value: string) => void;
  /**
   * Whether the radios stack or sit in a row. Arrow keys move between them in both layouts.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";
  /**
   * Size of the radios and their labels.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the group invalid: sets `aria-invalid` and gives every radio the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Disables every radio in the group.
   * @default false
   */
  disabled?: boolean;
  /**
   * Prevents changes while keeping the value submitted with a form.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Requires a selection before the surrounding form submits.
   * @default false
   */
  required?: boolean;
  /** Field name submitted with a form. */
  name?: string;
}

/** Picks exactly one of a few visible options. Label the group with a legend or `aria-labelledby`. */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  function RadioGroup(props, ref) {
    const {
      value,
      defaultValue,
      onValueChange,
      orientation = "vertical",
      size = "md",
      invalid,
      disabled,
      readOnly = false,
      required,
      name,
      className,
      "aria-describedby": describedBy,
      "aria-labelledby": labelledBy,
      ...rest
    } = useDefaults("RadioGroup", props);
    const field = useFieldBinding({
      "aria-describedby": describedBy,
      invalid,
      disabled,
      required,
    });

    return (
      <BaseRadioGroup
        ref={ref}
        className={cx("jp-radio-group", className)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        disabled={field.disabled}
        readOnly={readOnly}
        required={field.required}
        name={name}
        aria-orientation={orientation}
        aria-describedby={field["aria-describedby"]}
        aria-labelledby={labelledBy ?? field.labelId}
        aria-invalid={field.invalid || undefined}
        data-orientation={orientation}
        data-size={size}
        data-invalid={field.invalid ? "" : undefined}
        {...rest}
      />
    );
  },
);

export interface RadioProps
  extends Omit<ComponentPropsWithoutRef<"span">, "children" | "onChange" | "defaultValue"> {
  /** Label text. It is wrapped in the same `<label>` as the dot, so clicking it selects. */
  children?: ReactNode;
  /** Value this radio selects in its RadioGroup. */
  value: string;
  /**
   * Disables this radio only.
   * @default false
   */
  disabled?: boolean;
}

/** One option of a RadioGroup. Pass the label as children. */
export const Radio = forwardRef<HTMLSpanElement, RadioProps>(function Radio(
  { children, value, disabled = false, className, ...rest },
  ref,
) {
  const hasLabel = children !== undefined && children !== null;
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI renders the control and its hidden input inside this label
    <label className={cx("jp-radio", className)} data-disabled={disabled ? "" : undefined}>
      <BaseRadio.Root
        ref={ref}
        className="jp-radio__control"
        value={value}
        disabled={disabled}
        {...rest}
      >
        <BaseRadio.Indicator className="jp-radio__indicator" />
      </BaseRadio.Root>
      {hasLabel ? <span className="jp-radio__label">{children}</span> : null}
    </label>
  );
});
