import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { Container } from "../container/container.tsx";

/** One figure and what it measures. */
export interface StatsBandItem {
  /** The number, with any unit or suffix, such as "99.99%" or "4,000+". */
  value: ReactNode;
  /** What the number measures. Unique within the band. */
  label: string;
}

export interface StatsBandProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** The figures, in display order. Three or four read best. */
  stats: StatsBandItem[];
  /**
   * `subtle` uses a recessed background; `accent` fills the band with the accent colour.
   * @default "default"
   */
  tone?: "default" | "subtle" | "accent";
}

/** A band of large numbers with short labels. Two per row on narrow widths, one row when wide. */
export const StatsBand = forwardRef<HTMLElement, StatsBandProps>(function StatsBand(
  { stats, tone = "default", className, ...rest },
  ref,
) {
  return (
    <section ref={ref} className={cx("jp-stats-band", className)} data-tone={tone} {...rest}>
      <Container size="xl" padding="6" className="jp-stats-band__inner">
        <dl className="jp-stats-band__list">
          {stats.map(({ value, label }) => (
            <div key={label} className="jp-stats-band__stat">
              <dt className="jp-stats-band__label">{label}</dt>
              <dd className="jp-stats-band__value">{value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
});
