import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface SectionProps extends ComponentPropsWithoutRef<"section"> {
  /**
   * Vertical padding of the band.
   * @default "md"
   */
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  /**
   * `subtle` uses a recessed background; `inverted` swaps foreground and background colours.
   * @default "default"
   */
  tone?: "default" | "subtle" | "inverted";
}

/** A full-width vertical band of a page with its own padding and background tone. */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  { padding = "md", tone = "default", className, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      className={cx("jp-section", className)}
      data-padding={padding}
      data-tone={tone}
      {...rest}
    />
  );
});
