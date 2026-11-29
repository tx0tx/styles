import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface TestimonialProps extends ComponentPropsWithoutRef<"figure"> {
  /** Name of the person quoted. */
  author: ReactNode;
  /** The author's job title, and company if no `logo` is given. Named `authorRole` because `role` is the ARIA attribute. */
  authorRole?: ReactNode;
  /** Photo or initials for the author, such as an `img` with an empty `alt` or a round badge of initials. */
  avatar?: ReactNode;
  /** The author's company logo. Give it an accessible name, or hide it if `authorRole` already names the company. */
  logo?: ReactNode;
}

/** A customer quote with its author. Large and centred on its own, a card inside a TestimonialGrid. */
export const Testimonial = forwardRef<HTMLElement, TestimonialProps>(function Testimonial(
  { author, authorRole, avatar, logo, className, children, ...rest },
  ref,
) {
  return (
    <figure ref={ref} className={cx("jp-testimonial", className)} {...rest}>
      <blockquote className="jp-testimonial__quote">
        <p>{children}</p>
      </blockquote>
      <figcaption className="jp-testimonial__caption">
        {avatar ? <span className="jp-testimonial__avatar">{avatar}</span> : null}
        <span className="jp-testimonial__author">
          <span className="jp-testimonial__name">{author}</span>
          {authorRole ? <span className="jp-testimonial__role">{authorRole}</span> : null}
        </span>
        {logo ? <span className="jp-testimonial__logo">{logo}</span> : null}
      </figcaption>
    </figure>
  );
});

export interface TestimonialGridProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Columns once the grid is wide enough. It drops to two, then one, as its own width shrinks.
   * @default 3
   */
  columns?: 2 | 3;
}

/** Lays several Testimonials out as cards in a responsive grid. */
export const TestimonialGrid = forwardRef<HTMLDivElement, TestimonialGridProps>(
  function TestimonialGrid({ columns = 3, className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cx("jp-testimonial-grid", className)}
        data-columns={columns}
        {...rest}
      />
    );
  },
);
