import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface ButtonGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** Accessible name of the group, e.g. "Text alignment". Announced when focus enters it. */
  "aria-label": string;
  /**
   * Joins the buttons into one control: shared borders and only the outer corners rounded.
   * @default false
   */
  attached?: boolean;
  /**
   * Layout direction.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
}

/** Lays related buttons out together, optionally fused into one segmented control. */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { attached = false, orientation = "horizontal", className, ...rest },
  ref,
) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics and default styling this group does not want
    <div
      ref={ref}
      role="group"
      className={cx("jp-button-group", className)}
      data-orientation={orientation}
      data-attached={attached ? "" : undefined}
      {...rest}
    />
  );
});
