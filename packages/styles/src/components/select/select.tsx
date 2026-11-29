"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CheckIcon, ChevronDownIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectOptionGroup {
  /** Heading shown above the group's options. */
  label: string;
  options: SelectOption[];
}

export interface SelectProps {
  /** Options to choose from. Mix plain options and `{ label, options }` groups. */
  items: Array<SelectOption | SelectOptionGroup>;
  /** Controlled value. `null` means nothing is selected. */
  value?: string | null;
  /** Initial value when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new value when the user picks an option. */
  onValueChange?: (value: string | null) => void;
  /** Text shown while nothing is selected. */
  placeholder?: string;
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
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /**
   * Requires a value before the surrounding form submits.
   * @default false
   */
  required?: boolean;
  /** Field name submitted with a form. */
  name?: string;
  /** Id of the trigger, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the select. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the trigger. */
  className?: string;
  /**
   * Element the popup is rendered into. Pass one inside a themed subtree so the popup inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

function isGroup(item: SelectOption | SelectOptionGroup): item is SelectOptionGroup {
  return "options" in item;
}

function renderOption(option: SelectOption): ReactNode {
  return (
    <BaseSelect.Item
      key={option.value}
      value={option.value}
      disabled={option.disabled}
      className="jp-select__item"
    >
      <BaseSelect.ItemText className="jp-select__item-text">{option.label}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="jp-select__item-indicator">
        <CheckIcon />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

/** Picks one option from a list that opens on demand. For fewer than five options, consider radios. */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(props, ref) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    size = "md",
    invalid = false,
    disabled = false,
    required = false,
    name,
    id,
    className,
    container,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  } = useDefaults("Select", props);

  const flatOptions = items.flatMap((item) => (isGroup(item) ? item.options : [item]));

  return (
    <BaseSelect.Root
      items={flatOptions}
      {...(value !== undefined ? { value } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      onValueChange={(next) => onValueChange?.(next as string | null)}
      disabled={disabled}
      required={required}
      {...(name !== undefined ? { name } : {})}
    >
      <BaseSelect.Trigger
        ref={ref}
        id={id}
        className={cx("jp-select", className)}
        data-size={size}
        aria-invalid={invalid || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
      >
        <BaseSelect.Value className="jp-select__value" placeholder={placeholder} />
        <BaseSelect.Icon className="jp-select__icon">
          <ChevronDownIcon />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal {...(container ? { container } : {})}>
        <BaseSelect.Positioner
          className="jp-select__positioner"
          sideOffset={4}
          alignItemWithTrigger={false}
        >
          <BaseSelect.Popup className="jp-select__popup">
            <BaseSelect.List className="jp-select__list">
              {items.map((item) =>
                isGroup(item) ? (
                  <BaseSelect.Group key={item.label} className="jp-select__group">
                    <BaseSelect.GroupLabel className="jp-select__group-label">
                      {item.label}
                    </BaseSelect.GroupLabel>
                    {item.options.map(renderOption)}
                  </BaseSelect.Group>
                ) : (
                  renderOption(item)
                ),
              )}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
});
