"use client";

import { type ComponentPropsWithoutRef, forwardRef, type ReactNode, useId } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import type { ChartTableData, ResolvedSeries } from "./chart-utils.ts";

/** Props shared by every chart component. */
export interface ChartProps extends Omit<ComponentPropsWithoutRef<"figure">, "title" | "children"> {
  /** Visible title; also the accessible name of the chart. */
  title: string;
  /** Optional visible sentence under the title, referenced by `aria-describedby`. */
  description?: string;
  /**
   * What the chart shows and the main takeaway, in a sentence or two. Read by screen readers
   * together with the data table, so it should state the trend, not repeat the title.
   */
  summary: string;
  /** Fixed width in pixels. When omitted the chart fills its container's width. */
  width?: number | undefined;
  /**
   * Plot height in pixels.
   * @default 280
   */
  height?: number | undefined;
  /**
   * BCP 47 locale for number formatting. Set it explicitly so server and client output match.
   * @default "en-US"
   */
  locale?: string;
  /** Formats values in tooltips, axis ticks and the data table. Defaults to `Intl.NumberFormat`. */
  valueFormatter?: (value: number) => string;
  /** Formats category or x values in ticks, tooltips and the data table. Defaults to `String`. */
  categoryFormatter?: (value: string | number) => string;
  /**
   * Heading of the category column in the data table.
   * @default "Category"
   */
  categoryLabel?: string;
  /** Shows the interactive legend. Defaults to true when there is more than one series. */
  showLegend?: boolean;
  /**
   * Accessible name of the legend group.
   * @default "Series"
   */
  legendLabel?: string;
}

export interface ChartContainerProps
  extends Pick<
      ChartProps,
      "title" | "description" | "summary" | "width" | "height" | "showLegend" | "legendLabel"
    >,
    Omit<ComponentPropsWithoutRef<"figure">, "title"> {
  /** The plot. Hidden from assistive technology unless `plotAccessible`; the table stands in. */
  children: ReactNode;
  /**
   * Leaves the plot visible to assistive technology. Set it when the plot is itself an accessible
   * widget (a focusable grid), in which case a data table is redundant.
   * @default false
   */
  plotAccessible?: boolean;
  /** Series listed in the legend. */
  series?: ReadonlyArray<ResolvedSeries>;
  /** Keys of the series currently switched off. */
  hiddenSeries?: ReadonlySet<string>;
  /** Called with a series key when its legend button is pressed. */
  onToggleSeries?: (key: string) => void;
  /** Values for the visually hidden data table. Omit when the plot is accessible itself. */
  table?: ChartTableData;
}

/** Frames a chart with a title, description, legend and an accessible data table. */
export const ChartContainer = forwardRef<HTMLElement, ChartContainerProps>(
  function ChartContainer(props, ref) {
    const {
      title,
      description,
      summary,
      width,
      height,
      showLegend,
      legendLabel = "Series",
      children,
      plotAccessible = false,
      series = [],
      hiddenSeries,
      onToggleSeries,
      table,
      className,
      ...rest
    } = useDefaults("ChartContainer", props);
    const id = useId();
    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;
    const summaryId = `${id}-summary`;
    const describedBy = [description ? descriptionId : null, summaryId].filter(Boolean).join(" ");
    const legendVisible = showLegend ?? series.length > 1;

    return (
      <figure
        ref={ref}
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        className={cx("jp-chart-container", className)}
        {...rest}
      >
        <figcaption className="jp-chart-container__header">
          <span id={titleId} className="jp-chart-container__title">
            {title}
          </span>
          {description ? (
            <span id={descriptionId} className="jp-chart-container__description">
              {description}
            </span>
          ) : null}
        </figcaption>
        {legendVisible ? (
          <ChartLegend
            label={legendLabel}
            items={series}
            {...(hiddenSeries ? { hiddenSeries } : {})}
            {...(onToggleSeries ? { onToggle: onToggleSeries } : {})}
          />
        ) : null}
        <div
          className="jp-chart-container__plot"
          {...(plotAccessible ? {} : { "aria-hidden": true })}
          style={{ inlineSize: width, blockSize: height }}
        >
          {children}
        </div>
        <p id={summaryId} className="jp-visually-hidden">
          {summary}
        </p>
        {table ? (
          <ChartDataTable caption={title} columns={table.columns} rows={table.rows} />
        ) : null}
      </figure>
    );
  },
);

export interface ChartLegendProps extends Omit<ComponentPropsWithoutRef<"div">, "onToggle"> {
  /** Series to list, in the order of the chart. */
  items: ReadonlyArray<ResolvedSeries>;
  /** Keys of the series currently switched off. */
  hiddenSeries?: ReadonlySet<string>;
  /** Called with a series key when its button is pressed. */
  onToggle?: (key: string) => void;
  /** Accessible name of the group. */
  label: string;
}

/** Toggle buttons that show or hide each series; colour is never the only identifier. */
export const ChartLegend = forwardRef<HTMLDivElement, ChartLegendProps>(function ChartLegend(
  { items, hiddenSeries, onToggle, label, className, ...rest },
  ref,
) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping.
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cx("jp-chart-legend", className)}
      {...rest}
    >
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className="jp-chart-legend__item"
          aria-pressed={!hiddenSeries?.has(item.key)}
          onClick={() => onToggle?.(item.key)}
        >
          <span
            className="jp-chart-legend__swatch"
            data-series={item.colorIndex}
            aria-hidden="true"
          />
          {item.label}
        </button>
      ))}
    </div>
  );
});

/** The entry Recharts passes to tooltip content, reduced to what the tooltip reads. */
interface TooltipEntry {
  name?: unknown;
  dataKey?: unknown;
  value?: unknown;
}

export interface ChartTooltipContentProps {
  /** Supplied by Recharts: whether the tooltip is showing. */
  active?: boolean;
  /** Supplied by Recharts: the entries under the cursor. */
  payload?: ReadonlyArray<TooltipEntry>;
  /** Supplied by Recharts: the category under the cursor. */
  label?: string | number;
  /** Series that give each entry its label and colour. Unmatched entries show their own name. */
  series?: ReadonlyArray<ResolvedSeries>;
  /** Formats the value of each entry. */
  formatValue: (value: number) => string;
  /** Formats the heading. Defaults to `String`. */
  formatLabel?: (label: string | number) => string;
}

/** Tooltip body styled like a Popover: heading, then a swatch, name and value per series. */
export function ChartTooltipContent({
  active,
  payload,
  label,
  series = [],
  formatValue,
  formatLabel = String,
}: ChartTooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="jp-chart-tooltip">
      {label === undefined ? null : (
        <div className="jp-chart-tooltip__label">{formatLabel(label)}</div>
      )}
      <ul className="jp-chart-tooltip__list">
        {payload.map((entry) => {
          const match = series.find((item) =>
            [entry.dataKey, entry.name].some((id) => id === item.key || id === item.label),
          );
          return (
            <li key={String(entry.name ?? entry.dataKey)} className="jp-chart-tooltip__row">
              {match ? (
                <span
                  className="jp-chart-legend__swatch"
                  data-series={match.colorIndex}
                  aria-hidden="true"
                />
              ) : null}
              <span className="jp-chart-tooltip__name">{match?.label ?? String(entry.name)}</span>
              <span className="jp-chart-tooltip__value">
                {typeof entry.value === "number" ? formatValue(entry.value) : String(entry.value)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface ChartDataTableProps extends ComponentPropsWithoutRef<"div"> {
  /** Names the table for assistive technology. */
  caption: string;
  /** Column headings; the first heads the row-header column. */
  columns: ReadonlyArray<string>;
  /** One array of formatted cells per row; the first cell is the row header. */
  rows: ReadonlyArray<ReadonlyArray<string>>;
}

/** The chart's numbers as a table, visually hidden but available to screen readers. */
export const ChartDataTable = forwardRef<HTMLDivElement, ChartDataTableProps>(
  function ChartDataTable({ caption, columns, rows, className, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("jp-visually-hidden", className)} {...rest}>
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={columns[index]} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={columns[index]}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);
