"use client";

import { forwardRef, type ReactNode } from "react";
import {
  Pie,
  type PieSectorShapeProps,
  PieChart as RechartsPieChart,
  Sector,
  type SectorProps,
  Tooltip,
} from "recharts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import {
  ChartContainer,
  type ChartProps,
  ChartTooltipContent,
} from "../chart-container/chart-container.tsx";
import {
  chartColor,
  chartSize,
  DEFAULT_CHART_HEIGHT,
  DEFAULT_LOCALE,
  MARK_RING,
  type ResolvedSeries,
  useChartFormatters,
  useChartSeries,
} from "../chart-container/chart-utils.ts";

export interface PieChartSlice {
  /** Name of the slice, shown in the legend, tooltip and table. */
  name: string;
  /** Size of the slice; slices are drawn in proportion to their values. */
  value: number;
}

export interface PieChartProps extends ChartProps {
  /** The slices, clockwise from twelve o'clock. */
  data: ReadonlyArray<PieChartSlice>;
  /**
   * Cuts a hole in the middle, leaving room for `centerLabel`.
   * @default false
   */
  donut?: boolean;
  /**
   * Heading of the slice-name column in the data table.
   * @default "Slice"
   */
  categoryLabel?: string;
  /**
   * Heading of the value column in the data table.
   * @default "Value"
   */
  valueLabel?: string;
  /**
   * Heading of the share column in the data table.
   * @default "Share"
   */
  shareLabel?: string;
  /** Content centred in the hole of a donut, such as a total. Mirror it in `summary`. */
  centerLabel?: ReactNode;
}

const OUTER_RADIUS = "90%";
const DONUT_INNER_RADIUS = "62%";
const START_ANGLE = 90;
const END_ANGLE = -270;

/** Part-to-whole slices with an interactive legend, for few categories that sum to a total. */
export const PieChart = forwardRef<HTMLElement, PieChartProps>(function PieChart(props, ref) {
  const {
    data,
    donut = false,
    centerLabel,
    height = DEFAULT_CHART_HEIGHT,
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    categoryFormatter,
    categoryLabel = "Slice",
    valueLabel = "Value",
    shareLabel = "Share",
    className,
    ...rest
  } = useDefaults("PieChart", props);
  const { all, hidden, toggle } = useChartSeries(data.map((slice) => ({ key: slice.name })));
  const formatters = useChartFormatters({ locale, valueFormatter, categoryFormatter });
  const shown = data.filter((slice) => !hidden.has(slice.name));
  const colorOf = new Map<string, ResolvedSeries>(all.map((item) => [item.key, item]));
  const total = data.reduce((sum, slice) => sum + slice.value, 0);
  const share = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  return (
    <ChartContainer
      ref={ref}
      width={width}
      height={height}
      series={all}
      hiddenSeries={hidden}
      onToggleSeries={toggle}
      table={{
        columns: [categoryLabel, valueLabel, shareLabel],
        rows: data.map((slice) => [
          formatters.category(slice.name),
          formatters.value(slice.value),
          share.format(total === 0 ? 0 : slice.value / total),
        ]),
      }}
      className={cx("jp-pie-chart", className)}
      {...rest}
    >
      <RechartsPieChart accessibilityLayer={false} {...chartSize(width, height)}>
        <Pie
          data={shown as PieChartSlice[]}
          dataKey="value"
          nameKey="name"
          startAngle={START_ANGLE}
          endAngle={END_ANGLE}
          outerRadius={OUTER_RADIUS}
          innerRadius={donut ? DONUT_INNER_RADIUS : 0}
          isAnimationActive={false}
          shape={(props: PieSectorShapeProps) => (
            <Sector
              {...(props as SectorProps)}
              style={{
                fill: colorOf.get(String(props.name))?.color ?? chartColor(1),
                ...MARK_RING,
              }}
            />
          )}
        />
        <Tooltip
          isAnimationActive={false}
          content={<ChartTooltipContent series={all} formatValue={formatters.value} />}
        />
      </RechartsPieChart>
      {donut && centerLabel ? <div className="jp-pie-chart__center">{centerLabel}</div> : null}
    </ChartContainer>
  );
});
