import { Children, type ComponentPropsWithoutRef, forwardRef, isValidElement } from "react";
import { cx } from "../../internal/cx.ts";

export interface PaletteProps extends ComponentPropsWithoutRef<"ul"> {
  /** Accessible name of the list, e.g. "Brand colours". */
  label: string;
  /**
   * `cards` lays swatches in a responsive grid; `ramp` packs compact swatches into equal steps
   * on one line.
   * @default "cards"
   */
  layout?: "cards" | "ramp";
}

/** A named list of colour swatches. */
export const Palette = forwardRef<HTMLUListElement, PaletteProps>(function Palette(
  { label, layout = "cards", className, children, ...rest },
  ref,
) {
  return (
    <ul
      ref={ref}
      aria-label={label}
      className={cx("jp-palette", className)}
      data-layout={layout}
      {...rest}
    >
      {Children.toArray(children).map((child, index) => (
        <li key={isValidElement(child) ? child.key : index} className="jp-palette__item">
          {child}
        </li>
      ))}
    </ul>
  );
});
