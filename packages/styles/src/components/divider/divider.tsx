import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface DividerProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Direction of the rule. A vertical divider needs a parent with a defined height.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Text centred on the rule, such as "or". A labelled divider is plain content with decorative
   * lines, so the text stays readable to screen readers.
   */
  label?: ReactNode;
}

/** A thin rule that separates groups of content, optionally with a centred label. */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = "horizontal", label, className, ...rest },
  ref,
) {
  const hasLabel = label !== undefined && label !== null && label !== false;
  return (
    <div
      ref={ref}
      className={cx("jp-divider", className)}
      data-orientation={orientation}
      data-labelled={hasLabel ? "" : undefined}
      {...(hasLabel ? {} : { role: "separator", "aria-orientation": orientation })}
      {...rest}
    >
      {hasLabel ? (
        <>
          <span className="jp-divider__line" aria-hidden="true" />
          <span className="jp-divider__label">{label}</span>
          <span className="jp-divider__line" aria-hidden="true" />
        </>
      ) : null}
    </div>
  );
});
