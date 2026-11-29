"use client";

import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { type ComponentPropsWithoutRef, createContext, forwardRef, useContext } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Toggle, type ToggleProps } from "../toggle/toggle.tsx";

type Appearance = Required<Pick<ToggleProps, "variant" | "size">>;

const AppearanceContext = createContext<Appearance>({ variant: "outline", size: "md" });

export interface ToggleGroupProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** Controlled list of pressed item values. */
  value?: string[];
  /** Initially pressed item values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the full list of pressed values when the user changes the selection. */
  onValueChange?: (value: string[]) => void;
  /**
   * Allow several items pressed at once. When false, pressing an item releases the others.
   * @default false
   */
  multiple?: boolean;
  /**
   * Layout direction. Arrow keys follow it.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Disables every item.
   * @default false
   */
  disabled?: boolean;
  /**
   * `outline` fuses the items into one segmented control; `ghost` spaces them apart.
   * @default "outline"
   */
  variant?: Appearance["variant"];
  /**
   * Item height.
   * @default "md"
   */
  size?: Appearance["size"];
}

/** A set of toggles that share selection: pick one (segmented control) or several (formatting bar). */
export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(
  function ToggleGroup(props, ref) {
    const {
      value,
      defaultValue,
      onValueChange,
      multiple = false,
      orientation = "horizontal",
      disabled = false,
      variant = "outline",
      size = "md",
      className,
      ...rest
    } = useDefaults("ToggleGroup", props);

    return (
      <AppearanceContext.Provider value={{ variant, size }}>
        <BaseToggleGroup
          ref={ref}
          className={cx("jp-toggle-group", className)}
          data-variant={variant}
          multiple={multiple}
          orientation={orientation}
          disabled={disabled}
          {...(value !== undefined ? { value } : {})}
          {...(defaultValue !== undefined ? { defaultValue } : {})}
          onValueChange={(next) => onValueChange?.(next)}
          {...rest}
        />
      </AppearanceContext.Provider>
    );
  },
);

export interface ToggleGroupItemProps
  extends Omit<
    ToggleProps,
    "value" | "variant" | "size" | "pressed" | "defaultPressed" | "onPressedChange"
  > {
  /** Identifies the item in the group's `value`. Must be unique within the group. */
  value: string;
}

/** One option in a ToggleGroup. Icon-only items need an `aria-label`. */
export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem({ className, ...rest }, ref) {
    const { variant, size } = useContext(AppearanceContext);
    return (
      <Toggle
        ref={ref}
        variant={variant}
        size={size}
        className={cx("jp-toggle-group__item", className)}
        {...rest}
      />
    );
  },
);
