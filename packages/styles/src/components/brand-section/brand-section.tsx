import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface BrandSectionProps
  extends Omit<ComponentPropsWithoutRef<"section">, "id" | "title"> {
  /** Id of the heading, so `#<id>` links land on the section. Unique on the page. */
  id: string;
  /** Section heading. */
  title: string;
  /** One or two sentences under the heading. */
  description?: string;
  /**
   * Heading level, chosen to fit the page outline.
   * @default 2
   */
  level?: 2 | 3;
}

/** A labelled, linkable section of a brand book page. */
export const BrandSection = forwardRef<HTMLElement, BrandSectionProps>(function BrandSection(
  { id, title, description, level = 2, className, children, ...rest },
  ref,
) {
  const HeadingTag = level === 3 ? "h3" : "h2";
  return (
    <section
      ref={ref}
      className={cx("jp-brand-section", className)}
      aria-labelledby={id}
      data-level={level}
      {...rest}
    >
      <HeadingTag id={id} className="jp-brand-section__heading">
        {title}
      </HeadingTag>
      {description ? <p className="jp-brand-section__description">{description}</p> : null}
      <div className="jp-brand-section__body">{children}</div>
    </section>
  );
});
