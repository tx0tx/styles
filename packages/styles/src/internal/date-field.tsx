import { Popover } from "@base-ui/react/popover";
import { forwardRef, type ReactNode, useId } from "react";
import { cx } from "./cx.ts";
import { CalendarIcon, CloseIcon } from "./icons.tsx";

export interface DateFieldProps {
  /** BEM block of the owning component, e.g. `jp-date-picker`. */
  block: string;
  /** Formatted selection, or `null` while nothing is selected. */
  text: string | null;
  placeholder: string | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shows a clear button while there is a selection. */
  onClear: (() => void) | undefined;
  clearLabel: string;
  popupLabel: string;
  size: "sm" | "md" | "lg";
  invalid: boolean;
  disabled: boolean;
  name: string | undefined;
  /** Machine-readable value submitted under `name`. */
  formValue: string | undefined;
  id: string | undefined;
  className: string | undefined;
  container: HTMLElement | null | undefined;
  "aria-label": string | undefined;
  "aria-labelledby": string | undefined;
  "aria-describedby": string | undefined;
  /** Popup contents, usually a Calendar. */
  children: ReactNode;
}

/** The input-like trigger, clear button and popover shared by DatePicker and DateRangePicker. */
export const DateField = forwardRef<HTMLButtonElement, DateFieldProps>(
  function DateField(props, ref) {
    const {
      block,
      text,
      placeholder,
      open,
      onOpenChange,
      onClear,
      clearLabel,
      popupLabel,
      size,
      invalid,
      disabled,
      name,
      formValue,
      id,
      className,
      container,
      children,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    } = props;
    const generatedId = useId();
    const triggerId = id ?? generatedId;
    const valueId = `${triggerId}-value`;
    const clearable = onClear !== undefined && text !== null && !disabled;

    return (
      <div
        className={cx(block, className)}
        data-size={size}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      >
        <Popover.Root open={open} onOpenChange={onOpenChange}>
          <Popover.Trigger
            ref={ref}
            id={triggerId}
            disabled={disabled}
            className={`${block}__trigger`}
            data-clearable={clearable || undefined}
            aria-label={ariaLabel}
            // The value is part of the name so a screen reader says what is selected, not only the label.
            aria-labelledby={`${ariaLabelledBy ?? triggerId} ${valueId}`}
            aria-describedby={ariaDescribedBy}
          >
            <CalendarIcon className={`${block}__icon`} />
            <span
              id={valueId}
              className={`${block}__value`}
              data-placeholder={text === null || undefined}
            >
              {text ?? placeholder}
            </span>
          </Popover.Trigger>
          {clearable && (
            <button
              type="button"
              className={`${block}__clear`}
              aria-label={clearLabel}
              onClick={onClear}
            >
              <CloseIcon />
            </button>
          )}
          <Popover.Portal {...(container ? { container } : {})}>
            <Popover.Positioner className={`${block}__positioner`} sideOffset={4} align="start">
              <Popover.Popup className={`${block}__popup`} aria-label={popupLabel}>
                {children}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
        {name !== undefined && formValue !== undefined && (
          <input type="hidden" name={name} value={formValue} />
        )}
      </div>
    );
  },
);
