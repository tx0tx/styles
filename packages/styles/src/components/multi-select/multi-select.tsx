"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { forwardRef, useMemo } from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon, CloseIcon } from "../../internal/icons.tsx";
import {
  findOption,
  isSameOption,
  type OptionGroup,
  type OptionItem,
  OptionList,
  toListItems,
} from "../../internal/option-list.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export type MultiSelectOption = OptionItem;
export type MultiSelectOptionGroup = OptionGroup;

const DEFAULT_MAX_VISIBLE_CHIPS = 3;

export interface MultiSelectProps {
  /** Options to choose from. Mix plain options and `{ label, options }` groups. */
  items: Array<MultiSelectOption | MultiSelectOptionGroup>;
  /** Controlled values, in selection order. */
  value?: string[];
  /** Initial values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the new list of values when the user adds or removes one. */
  onValueChange?: (value: string[]) => void;
  /** Text shown in the input while nothing is selected. */
  placeholder?: string;
  /**
   * Text shown in the popup when no option matches what was typed.
   * @default "No results found"
   */
  emptyText?: string;
  /**
   * Builds the accessible name of a chip's remove button from the option's label.
   * @default (label) => `Remove ${label}`
   */
  removeLabel?: (label: string) => string;
  /**
   * How many chips to show before the rest collapse into a "+N" count. The collapsed options stay selected.
   * @default 3
   */
  maxVisibleChips?: number;
  /**
   * Control height. Chips wrap, so the control grows taller than this as needed.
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
   * Requires at least one value before the surrounding form submits.
   * @default false
   */
  required?: boolean;
  /** Field name submitted with a form, once per selected value. */
  name?: string;
  /** Id of the input, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the control. */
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

function defaultRemoveLabel(label: string): string {
  return `Remove ${label}`;
}

function toOptions(values: string[], options: MultiSelectOption[]): MultiSelectOption[] {
  return values.flatMap((value) => findOption(options, value) ?? []);
}

/** Picks several options from a filterable list and shows each choice as a removable chip. */
export const MultiSelect = forwardRef<HTMLInputElement, MultiSelectProps>(
  function MultiSelect(props, ref) {
    const {
      items,
      value,
      defaultValue,
      onValueChange,
      placeholder,
      emptyText = "No results found",
      removeLabel = defaultRemoveLabel,
      maxVisibleChips = DEFAULT_MAX_VISIBLE_CHIPS,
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
    } = useDefaults("MultiSelect", props);

    const list = useMemo(() => toListItems(items), [items]);
    const selection =
      value !== undefined
        ? { value: toOptions(value, list.flat) }
        : defaultValue !== undefined
          ? { defaultValue: toOptions(defaultValue, list.flat) }
          : {};

    return (
      <BaseCombobox.Root<MultiSelectOption, true>
        multiple
        items={list.items}
        {...selection}
        onValueChange={(next) => onValueChange?.(next.map((option) => option.value))}
        // Keeping the popup open lets people pick several options from one query.
        onOpenChange={(open, details) => {
          if (!open && details.reason === "item-press") details.cancel();
        }}
        isItemEqualToValue={isSameOption}
        disabled={disabled}
        required={required}
        {...(name !== undefined ? { name } : {})}
      >
        <BaseCombobox.InputGroup
          className={cx("jp-multi-select", className)}
          data-size={size}
          data-invalid={invalid || undefined}
        >
          <BaseCombobox.Value>
            {(selected: MultiSelectOption[]) => (
              <BaseCombobox.Chips className="jp-multi-select__chips">
                {selected.slice(0, maxVisibleChips).map((option) => (
                  <BaseCombobox.Chip
                    key={option.value}
                    className="jp-multi-select__chip"
                    aria-label={option.label}
                  >
                    <span className="jp-multi-select__chip-label">{option.label}</span>
                    <BaseCombobox.ChipRemove
                      className="jp-multi-select__chip-remove"
                      aria-label={removeLabel(option.label)}
                    >
                      <CloseIcon />
                    </BaseCombobox.ChipRemove>
                  </BaseCombobox.Chip>
                ))}
                {selected.length > maxVisibleChips && (
                  <span className="jp-multi-select__more">
                    +{selected.length - maxVisibleChips}
                  </span>
                )}
                <BaseCombobox.Input
                  ref={ref}
                  id={id}
                  className="jp-multi-select__input"
                  placeholder={selected.length > 0 ? undefined : placeholder}
                  aria-invalid={invalid || undefined}
                  aria-label={ariaLabel}
                  aria-labelledby={ariaLabelledBy}
                  aria-describedby={ariaDescribedBy}
                />
              </BaseCombobox.Chips>
            )}
          </BaseCombobox.Value>
          <BaseCombobox.Icon className="jp-multi-select__icon">
            <ChevronDownIcon />
          </BaseCombobox.Icon>
        </BaseCombobox.InputGroup>
        <OptionList
          block="jp-multi-select"
          grouped={list.grouped}
          emptyText={emptyText}
          container={container}
        />
      </BaseCombobox.Root>
    );
  },
);
