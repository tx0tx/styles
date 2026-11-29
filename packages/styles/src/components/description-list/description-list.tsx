import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface DescriptionListProps extends ComponentPropsWithoutRef<"dl"> {
  /**
   * `horizontal` puts each term beside its details; `stacked` puts the details under the term.
   * @default "horizontal"
   */
  layout?: "horizontal" | "stacked";
  /**
   * Draws a rule between entries.
   * @default false
   */
  dividers?: boolean;
}

/** A `<dl>` of terms and their details, such as record properties or settings. */
export const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(
  function DescriptionList({ layout = "horizontal", dividers = false, className, ...rest }, ref) {
    return (
      <dl
        ref={ref}
        className={cx("jp-description-list", className)}
        data-layout={layout}
        data-dividers={dividers ? "" : undefined}
        {...rest}
      />
    );
  },
);

export interface DescriptionTermProps extends ComponentPropsWithoutRef<"dt"> {}

/** The name of a property. */
export const DescriptionTerm = forwardRef<HTMLElement, DescriptionTermProps>(
  function DescriptionTerm({ className, ...rest }, ref) {
    return <dt ref={ref} className={cx("jp-description-list__term", className)} {...rest} />;
  },
);

export interface DescriptionDetailsProps extends ComponentPropsWithoutRef<"dd"> {}

/** The value of the term above it. A term may have several. */
export const DescriptionDetails = forwardRef<HTMLElement, DescriptionDetailsProps>(
  function DescriptionDetails({ className, ...rest }, ref) {
    return <dd ref={ref} className={cx("jp-description-list__details", className)} {...rest} />;
  },
);
