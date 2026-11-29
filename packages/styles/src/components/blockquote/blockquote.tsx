import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface BlockquoteProps extends ComponentPropsWithoutRef<"blockquote"> {}

/** A quotation set apart from the surrounding text. */
export const Blockquote = forwardRef<HTMLQuoteElement, BlockquoteProps>(function Blockquote(
  { className, ...rest },
  ref,
) {
  return <blockquote ref={ref} className={cx("jp-blockquote", className)} {...rest} />;
});

export interface BlockquoteCitationProps extends ComponentPropsWithoutRef<"footer"> {}

/** Attribution for the quote, placed after its text inside the Blockquote. */
export const BlockquoteCitation = forwardRef<HTMLElement, BlockquoteCitationProps>(
  function BlockquoteCitation({ className, ...rest }, ref) {
    return <footer ref={ref} className={cx("jp-blockquote__citation", className)} {...rest} />;
  },
);
