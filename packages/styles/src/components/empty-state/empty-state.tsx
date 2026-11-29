import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface EmptyStateProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Heading text. */
  title: ReactNode;
  /**
   * Heading level, chosen to fit the page outline.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Explains why there is nothing here and what to do about it. */
  description?: ReactNode;
  /** Icon or illustration above the title. Decorative, so it is hidden from assistive technology. */
  icon?: ReactNode;
  /** Extra content between the description and the actions. */
  children?: ReactNode;
  /** The main next step, usually a solid Button. */
  action?: ReactNode;
  /** An alternative step, usually an outline or link Button. */
  secondaryAction?: ReactNode;
}

/** Fills a space that has no content yet and points to the next step. */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  {
    title,
    headingLevel = 3,
    description,
    icon,
    children,
    action,
    secondaryAction,
    className,
    ...rest
  },
  ref,
) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div ref={ref} className={cx("jp-empty-state", className)} {...rest}>
      {icon ? (
        <div className="jp-empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <Heading className="jp-empty-state__title">{title}</Heading>
      {description ? <p className="jp-empty-state__description">{description}</p> : null}
      {children}
      {action || secondaryAction ? (
        <div className="jp-empty-state__actions">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
});
