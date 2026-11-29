"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { forwardRef, useMemo } from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon } from "../../internal/icons.tsx";
import {
  findOption,
  isSameOption,
  type OptionGroup,
  type OptionItem,
  OptionList,
  toListItems,
} from "../../internal/option-list.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export type ComboboxOption = OptionItem;
export type ComboboxOptionGroup = OptionGroup;

export interface ComboboxProps {
  /** Options to choose from. Mix plain options and `{ label, options }` groups. */
  items: Array<ComboboxOption | ComboboxOptionGroup>;
  /** Controlled value. `null` means nothing is selected. */
  value?: string | null;
  /** Initial value when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new value when the user picks an option or clears the input. */
  onValueChange?: (value: string | null) => void;
  /** Text shown in the input while it is empty. */
  placeholder?: string;
  /**
   * Text shown in the popup when no option matches what was typed.
   * @default "No results found"
   */
  emptyText?: string;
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
  /** Id of the input, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the combobox. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the input group. */
  className?: string;
  /**
   * Element the popup is rendered into. Pass one inside a themed subtree so the popup inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Picks one option from a list that filters as the user types. Use it when there are too many options to scan. */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(props, ref) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    emptyText = "No results found",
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
  } = useDefaults("Combobox", props);

  const list = useMemo(() => toListItems(items), [items]);
  const selection =
    value !== undefined
      ? { value: value === null ? null : findOption(list.flat, value) }
      : defaultValue !== undefined
        ? { defaultValue: defaultValue === null ? null : findOption(list.flat, defaultValue) }
        : {};

  return (
    <BaseCombobox.Root<ComboboxOption>
      items={list.items}
      {...selection}
      onValueChange={(next) => onValueChange?.(next?.value ?? null)}
      isItemEqualToValue={isSameOption}
      disabled={disabled}
      required={required}
      {...(name !== undefined ? { name } : {})}
    >
      <BaseCombobox.InputGroup
        className={cx("jp-combobox", className)}
        data-size={size}
        data-invalid={invalid || undefined}
      >
        <BaseCombobox.Input
          ref={ref}
          id={id}
          className="jp-combobox__input"
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
        />
        <BaseCombobox.Icon className="jp-combobox__icon">
          <ChevronDownIcon />
        </BaseCombobox.Icon>
      </BaseCombobox.InputGroup>
      <OptionList
        block="jp-combobox"
        grouped={list.grouped}
        emptyText={emptyText}
        container={container}
      />
    </BaseCombobox.Root>
  );
});
