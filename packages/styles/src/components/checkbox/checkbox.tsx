"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CheckIcon, MinusIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { ClearFieldContext, useFieldBinding } from "../field/field.tsx";

export interface CheckboxProps
  extends Omit<ComponentPropsWithoutRef<"span">, "children" | "onChange" | "defaultChecked"> {
  /** Label text. It is wrapped in the same `<label>` as the box, so clicking it toggles. */
  children?: ReactNode;
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new checked state when the user toggles the box. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Shows the mixed state, e.g. when only some child options are selected. Checking still toggles.
   * @default false
   */
  indeterminate?: boolean;
  /**
   * Makes this the box that selects every box in its CheckboxGroup (requires the group's `allValues`).
   * @default false
   */
  parent?: boolean;
  /**
   * Box and label size.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the box invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /**
   * Prevents changes while keeping the value submitted with a form.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Requires the box to be checked before the surrounding form submits.
   * @default false
   */
  required?: boolean;
  /** Field name submitted with a form. */
  name?: string;
  /** Value submitted when checked, and the key this box has inside a CheckboxGroup. */
  value?: string;
}

/** A box that is on, off or mixed. Pass the label as children. */
export const Checkbox = forwardRef<HTMLSpanElement, CheckboxProps>(function Checkbox(props, ref) {
  const {
    children,
    checked,
    defaultChecked,
    onCheckedChange,
    indeterminate = false,
    parent = false,
    size = "md",
    invalid,
    disabled,
    readOnly = false,
    required,
    name,
    value,
    className,
    "aria-describedby": describedBy,
    "aria-labelledby": labelledBy,
    ...rest
  } = useDefaults("Checkbox", props);
  const field = useFieldBinding({
    "aria-describedby": describedBy,
    invalid,
    disabled,
    required,
  });
  const hasLabel = children !== undefined && children !== null;

  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI renders the control and its hidden input inside this label
    <label
      className={cx("jp-checkbox", className)}
      data-size={size}
      data-disabled={field.disabled ? "" : undefined}
    >
      <BaseCheckbox.Root
        ref={ref}
        className="jp-checkbox__box"
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={(next) => onCheckedChange?.(next)}
        indeterminate={indeterminate}
        parent={parent}
        disabled={field.disabled}
        readOnly={readOnly}
        required={field.required}
        name={name}
        value={value}
        aria-describedby={field["aria-describedby"]}
        aria-invalid={field.invalid || undefined}
        aria-labelledby={labelledBy ?? (hasLabel ? undefined : field.labelId)}
        {...rest}
      >
        <BaseCheckbox.Indicator
          className="jp-checkbox__indicator"
          render={(indicatorProps, state) => (
            <span {...indicatorProps}>{state.indeterminate ? <MinusIcon /> : <CheckIcon />}</span>
          )}
        />
      </BaseCheckbox.Root>
      {hasLabel ? <span className="jp-checkbox__label">{children}</span> : null}
    </label>
  );
});

export interface CheckboxGroupProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** The Checkbox elements. */
  children?: ReactNode;
  /** Controlled list of checked values. */
  value?: string[];
  /** Initially checked values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the full list of checked values when any box changes. */
  onValueChange?: (value: string[]) => void;
  /** Every value in the group. Required for a `parent` Checkbox to work. */
  allValues?: string[];
  /**
   * Disables every box in the group.
   * @default false
   */
  disabled?: boolean;
  /**
   * Whether the boxes stack or sit in a row.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";
  /**
   * Marks the group invalid: every box takes the danger border.
   * @default false
   */
  invalid?: boolean;
}

/** Groups related checkboxes under one label and one value list. Label it with a legend or `aria-labelledby`. */
export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(
  function CheckboxGroup(props, ref) {
    const {
      value,
      defaultValue,
      onValueChange,
      allValues,
      disabled,
      orientation = "vertical",
      invalid,
      className,
      "aria-describedby": describedBy,
      "aria-labelledby": labelledBy,
      children,
      ...rest
    } = useDefaults("CheckboxGroup", props);
    const field = useFieldBinding({ "aria-describedby": describedBy, invalid, disabled });

    return (
      <BaseCheckboxGroup
        ref={ref}
        className={cx("jp-checkbox-group", className)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        allValues={allValues}
        disabled={field.disabled}
        aria-describedby={field["aria-describedby"]}
        aria-labelledby={labelledBy ?? field.labelId}
        data-orientation={orientation}
        data-invalid={field.invalid ? "" : undefined}
        {...rest}
      >
        <ClearFieldContext>{children}</ClearFieldContext>
      </BaseCheckboxGroup>
    );
  },
);
