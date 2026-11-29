"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { useFieldBinding } from "../field/field.tsx";

export interface SwitchProps
  extends Omit<ComponentPropsWithoutRef<"span">, "children" | "onChange" | "defaultChecked"> {
  /** Label text. It is wrapped in the same `<label>` as the track, so clicking it toggles. */
  children?: ReactNode;
  /** Controlled on/off state. */
  checked?: boolean;
  /** Initial on/off state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state when the user toggles the switch. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Track and label size.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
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
   * Requires the switch to be on before the surrounding form submits.
   * @default false
   */
  required?: boolean;
  /** Field name submitted with a form. */
  name?: string;
  /** Value submitted when on. */
  value?: string;
}

/** A setting that is on or off and takes effect immediately. Use a checkbox when a form submit applies it. */
export const Switch = forwardRef<HTMLSpanElement, SwitchProps>(function Switch(props, ref) {
  const {
    children,
    checked,
    defaultChecked,
    onCheckedChange,
    size = "md",
    disabled,
    readOnly = false,
    required,
    name,
    value,
    className,
    "aria-describedby": describedBy,
    "aria-labelledby": labelledBy,
    ...rest
  } = useDefaults("Switch", props);
  const field = useFieldBinding({ "aria-describedby": describedBy, disabled, required });
  const hasLabel = children !== undefined && children !== null;

  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Base UI renders the control and its hidden input inside this label
    <label
      className={cx("jp-switch", className)}
      data-size={size}
      data-disabled={field.disabled ? "" : undefined}
    >
      <BaseSwitch.Root
        ref={ref}
        className="jp-switch__track"
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={(next) => onCheckedChange?.(next)}
        disabled={field.disabled}
        readOnly={readOnly}
        required={field.required}
        name={name}
        value={value}
        aria-describedby={field["aria-describedby"]}
        aria-labelledby={labelledBy ?? (hasLabel ? undefined : field.labelId)}
        {...rest}
      >
        <BaseSwitch.Thumb className="jp-switch__thumb" />
      </BaseSwitch.Root>
      {hasLabel ? <span className="jp-switch__label">{children}</span> : null}
    </label>
  );
});
