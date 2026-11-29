import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";

export interface TimelineProps extends ComponentPropsWithoutRef<"ol"> {}

/** A vertical, ordered activity feed. */
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { className, ...rest },
  ref,
) {
  return <ol ref={ref} className={cx("jp-timeline", className)} {...rest} />;
});

export interface TimelineItemProps extends Omit<ComponentPropsWithoutRef<"li">, "title"> {
  /** What happened. */
  title: ReactNode;
  /** More detail under the title. */
  description?: ReactNode;
  /** When it happened, as readable text such as "2 hours ago". */
  time?: ReactNode;
  /** Machine-readable timestamp for the `<time>` element, for example "2026-03-14T09:30". Needs `time`. */
  dateTime?: string;
  /** Marker icon. Hidden from assistive technology; the title must carry the meaning. */
  icon?: ReactNode;
  /**
   * Colour of the marker.
   * @default "neutral"
   */
  tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
}

/** One event in a Timeline. */
export const TimelineItem = forwardRef<HTMLLIElement, TimelineItemProps>(function TimelineItem(
  { title, description, time, dateTime, icon, tone = "neutral", className, ...rest },
  ref,
) {
  return (
    <li ref={ref} className={cx("jp-timeline__item", className)} data-tone={tone} {...rest}>
      <span className="jp-timeline__marker" aria-hidden="true">
        {icon}
      </span>
      <div className="jp-timeline__content">
        <p className="jp-timeline__title">{title}</p>
        {description ? <p className="jp-timeline__description">{description}</p> : null}
        {time ? (
          <time className="jp-timeline__time" dateTime={dateTime}>
            {time}
          </time>
        ) : null}
      </div>
    </li>
  );
});
