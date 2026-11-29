"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { MinusIcon, PlusIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { useFieldBinding } from "../field/field.tsx";

export interface NumberInputProps
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    | "size"
    | "type"
    | "value"
    | "defaultValue"
    | "onChange"
    | "min"
    | "max"
    | "step"
    | "children"
    | "className"
  > {
  /** Controlled value. `null` means the field is empty. */
  value?: number | null;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Called with the parsed number (or `null` when emptied) each time it changes. */
  onValueChange?: (value: number | null) => void;
  /** Called when the user finishes an edit: on blur, Enter, or a stepper press. Use it to save. */
  onValueCommitted?: (value: number | null) => void;
  /** Lowest allowed value. Steppers and arrow keys stop here, and typed values are clamped. */
  min?: number;
  /** Highest allowed value. Steppers and arrow keys stop here, and typed values are clamped. */
  max?: number;
  /**
   * Amount added or removed by the steppers and the arrow keys.
   * @default 1
   */
  step?: number;
  /**
   * Amount used with Alt + arrow keys.
   * @default 0.1
   */
  smallStep?: number;
  /**
   * Amount used with Shift + arrow keys.
   * @default 10
   */
  largeStep?: number;
  /** `Intl.NumberFormat` options controlling how the value is shown, e.g. `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  /** Locale used to format and parse the value. Defaults to the browser locale. */
  locale?: Intl.LocalesArgument;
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
  /**
   * Shows the minus and plus buttons. The arrow keys still work without them.
   * @default true
   */
  showSteppers?: boolean;
  /**
   * Accessible name of the minus button. Translate it for other locales.
   * @default "Decrease"
   */
  decrementLabel?: string;
  /**
   * Accessible name of the plus button. Translate it for other locales.
   * @default "Increase"
   */
  incrementLabel?: string;
  /** Class for the outer element. */
  className?: string;
}

/** A numeric field with stepper buttons, arrow-key stepping, bounds and locale-aware formatting. */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  function NumberInput(props, ref) {
    const {
      value,
      defaultValue,
      onValueChange,
      onValueCommitted,
      min,
      max,
      step = 1,
      smallStep,
      largeStep,
      format,
      locale,
      size = "md",
      invalid,
      showSteppers = true,
      decrementLabel = "Decrease",
      incrementLabel = "Increase",
      id,
      name,
      disabled,
      readOnly = false,
      required,
      className,
      "aria-describedby": describedBy,
      ...rest
    } = useDefaults("NumberInput", props);
    const field = useFieldBinding({
      id,
      "aria-describedby": describedBy,
      invalid,
      disabled,
      required,
    });

    return (
      <BaseNumberField.Root
        className={cx("jp-number-input", className)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        onValueCommitted={(next) => onValueCommitted?.(next)}
        min={min}
        max={max}
        step={step}
        smallStep={smallStep}
        largeStep={largeStep}
        format={format}
        locale={locale}
        id={field.id}
        name={name}
        disabled={field.disabled}
        readOnly={readOnly}
        required={field.required}
        data-size={size}
        data-invalid={field.invalid ? "" : undefined}
      >
        <BaseNumberField.Group className="jp-number-input__group">
          {showSteppers ? (
            <BaseNumberField.Decrement
              className="jp-number-input__stepper"
              aria-label={decrementLabel}
            >
              <MinusIcon />
            </BaseNumberField.Decrement>
          ) : null}
          <BaseNumberField.Input
            ref={ref}
            className="jp-number-input__input"
            aria-describedby={field["aria-describedby"]}
            aria-invalid={field.invalid || undefined}
            {...rest}
          />
          {showSteppers ? (
            <BaseNumberField.Increment
              className="jp-number-input__stepper"
              aria-label={incrementLabel}
            >
              <PlusIcon />
            </BaseNumberField.Increment>
          ) : null}
        </BaseNumberField.Group>
      </BaseNumberField.Root>
    );
  },
);
