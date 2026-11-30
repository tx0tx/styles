import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";

export interface ClearSpaceProps extends ComponentPropsWithoutRef<"figure"> {
  /** Width of the protected zone on every side, as a CSS length. Defaults to --jp-space-6. */
  space?: string;
  /** The clear-space rule in words. */
  caption?: ReactNode;
}

/** Shows the empty zone that must surround a logo. */
export const ClearSpace = forwardRef<HTMLElement, ClearSpaceProps>(function ClearSpace(
  { space, caption, className, children, ...rest },
  ref,
) {
  return (
    <figure ref={ref} className={cx("jp-clear-space", className)} {...rest}>
      <div
        className="jp-clear-space__zone"
        style={withCustomProperties({ "--jp-clear-space-size": space || undefined }, undefined)}
      >
        <div className="jp-clear-space__artwork">{children}</div>
      </div>
      {caption ? <figcaption className="jp-clear-space__caption">{caption}</figcaption> : null}
    </figure>
  );
});
