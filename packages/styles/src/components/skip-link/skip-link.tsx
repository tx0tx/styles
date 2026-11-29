import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface SkipLinkProps extends Omit<ComponentPropsWithoutRef<"a">, "href"> {
  /** The `id` of the element to move focus to, usually the page's `<main>`. Give that element `tabIndex={-1}`. */
  targetId: string;
}

/** A link that stays off-screen until it receives keyboard focus, letting users bypass repeated navigation. */
export const SkipLink = forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink(
  { targetId, className, children = "Skip to main content", ...rest },
  ref,
) {
  return (
    <a ref={ref} className={cx("jp-skip-link", className)} href={`#${targetId}`} {...rest}>
      {children}
    </a>
  );
});
