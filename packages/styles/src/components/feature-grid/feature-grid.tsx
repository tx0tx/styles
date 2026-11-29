import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { Container } from "../container/container.tsx";
import { Heading } from "../heading/heading.tsx";
import { Lead } from "../lead/lead.tsx";

export interface FeatureGridProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Short label above the title. */
  eyebrow?: ReactNode;
  /** Heading for the whole grid. Leave out when the surrounding page already introduces it. */
  title?: ReactNode;
  /** Sentence or two under the title. */
  description?: ReactNode;
  /**
   * Semantic level of the grid's title. The title of each Feature is one level deeper.
   * @default 2
   */
  level?: 1 | 2 | 3 | 4 | 5;
  /**
   * Columns once the grid is wide enough. It drops to two, then one, as its own width shrinks.
   * @default 3
   */
  columns?: 2 | 3 | 4;
}

/** A section of features laid out in two, three or four columns, with an optional heading. */
export const FeatureGrid = forwardRef<HTMLElement, FeatureGridProps>(function FeatureGrid(
  { eyebrow, title, description, level = 2, columns = 3, className, children, ...rest },
  ref,
) {
  const hasHeader = eyebrow || title || description;
  return (
    <section
      ref={ref}
      className={cx("jp-feature-grid", className)}
      data-columns={columns}
      {...rest}
    >
      <Container size="xl" padding="6" className="jp-feature-grid__inner">
        {hasHeader ? (
          <div className="jp-feature-grid__header">
            {eyebrow ? <p className="jp-feature-grid__eyebrow">{eyebrow}</p> : null}
            {title ? (
              <Heading level={level} size="3xl" balance className="jp-feature-grid__title">
                {title}
              </Heading>
            ) : null}
            {description ? (
              <Lead className="jp-feature-grid__description">{description}</Lead>
            ) : null}
          </div>
        ) : null}
        <ul className="jp-feature-grid__items">{children}</ul>
      </Container>
    </section>
  );
});

export interface FeatureProps extends Omit<ComponentPropsWithoutRef<"li">, "title"> {
  /** Icon shown in the tile. It is decorative: the title carries the meaning. */
  icon?: ReactNode;
  /** Name of the feature. */
  title: ReactNode;
  /** One or two sentences about what the feature does for the reader. */
  description?: ReactNode;
  /** Optional link, such as a `Link` reading "Learn more". Give it a label that names the feature. */
  link?: ReactNode;
  /**
   * Semantic level of the title. Match it to one below the FeatureGrid's `level`.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6;
}

/** One feature: an icon tile, a title, a short description and an optional link. */
export const Feature = forwardRef<HTMLLIElement, FeatureProps>(function Feature(
  { icon, title, description, link, level = 3, className, ...rest },
  ref,
) {
  return (
    <li ref={ref} className={cx("jp-feature", className)} {...rest}>
      {icon ? (
        <span className="jp-feature__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <Heading level={level} size="xl" className="jp-feature__title">
        {title}
      </Heading>
      {description ? <p className="jp-feature__description">{description}</p> : null}
      {link ? <div className="jp-feature__link">{link}</div> : null}
    </li>
  );
});
