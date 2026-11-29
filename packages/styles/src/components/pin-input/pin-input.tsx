"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { forwardRef, useId } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

const DEFAULT_LENGTH = 6;

export interface PinInputProps {
  /**
   * Number of character slots.
   * @default 6
   */
  length?: number;
  /**
   * Characters the slots accept.
   * @default "numeric"
   */
  type?: "numeric" | "alphanumeric";
  /**
   * Hides entered characters, for codes that should not be shown on a shared screen.
   * @default false
   */
  mask?: boolean;
  /** Controlled value. Shorter than `length` while the code is incomplete. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the current characters whenever they change. */
  onValueChange?: (value: string) => void;
  /** Called once with the full code when every slot is filled. */
  onComplete?: (value: string) => void;
  /**
   * Builds the accessible name of every slot after the first, which takes the field's label.
   * @default (index, length) => `Character ${index} of ${length}`
   */
  slotLabel?: (index: number, length: number) => string;
  /**
   * Slot size.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Prevents interaction and dims the slots.
   * @default false
   */
  disabled?: boolean;
  /**
   * Requires a complete code before the surrounding form submits.
   * @default false
   */
  required?: boolean;
  /** Field name submitted with a form. */
  name?: string;
  /** Id of the first slot, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. Rendered as a visually hidden `<label>` for the first slot. */
  "aria-label"?: string;
  /** Id of the element that labels the field. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the slot row. */
  className?: string;
}

function defaultSlotLabel(index: number, length: number): string {
  return `Character ${index} of ${length}`;
}

/** A row of single-character boxes for a one-time code, with paste and autofill support. */
export const PinInput = forwardRef<HTMLDivElement, PinInputProps>(function PinInput(props, ref) {
  const {
    length = DEFAULT_LENGTH,
    type = "numeric",
    mask = false,
    value,
    defaultValue,
    onValueChange,
    onComplete,
    slotLabel = defaultSlotLabel,
    size = "md",
    invalid = false,
    disabled = false,
    required = false,
    name,
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  } = useDefaults("PinInput", props);
  const generatedId = useId();
  const firstSlotId = id ?? generatedId;

  return (
    <>
      {ariaLabel !== undefined && (
        <label htmlFor={firstSlotId} className="jp-pin-input__label">
          {ariaLabel}
        </label>
      )}
      <OTPField.Root
        ref={ref}
        length={length}
        validationType={type}
        mask={mask}
        {...(value !== undefined ? { value } : {})}
        {...(defaultValue !== undefined ? { defaultValue } : {})}
        onValueChange={(next) => onValueChange?.(next)}
        onValueComplete={(next) => onComplete?.(next)}
        disabled={disabled}
        required={required}
        {...(name !== undefined ? { name } : {})}
        id={firstSlotId}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className={cx("jp-pin-input", className)}
        data-size={size}
      >
        {Array.from({ length }, (_, index) => (
          <OTPField.Input
            key={index}
            className="jp-pin-input__slot"
            aria-invalid={invalid || undefined}
            {...(index > 0 ? { "aria-label": slotLabel(index + 1, length) } : {})}
          />
        ))}
      </OTPField.Root>
    </>
  );
});
