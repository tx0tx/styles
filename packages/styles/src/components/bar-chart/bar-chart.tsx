"use client";

import { forwardRef } from "react";
import { Bar, BarStack, BarChart as RechartsBarChart } from "recharts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { CartesianAxes } from "../chart-container/chart-axes.tsx";
import { ChartContainer, type ChartProps } from "../chart-container/chart-container.tsx";
import {
  type ChartDatum,
  type ChartSeries,
  chartSize,
  DEFAULT_CHART_HEIGHT,
  DEFAULT_LOCALE,
  MARK_RING,
  seriesTable,
  useChartFormatters,
  useChartSeries,
} from "../chart-container/chart-utils.ts";

export interface BarChartProps extends ChartProps {
  /** One object per category, holding the category and a number for each series. */
  data: ReadonlyArray<ChartDatum>;
  /** Field of each datum that holds the category. */
  categoryKey: string;
  /** The bars to draw per category. */
  series: ReadonlyArray<ChartSeries>;
  /**
   * `vertical` bars rise from the x axis; `horizontal` bars extend from the y axis, which
   * suits long category names.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";
  /**
   * Stacks the series into one bar per category instead of grouping them side by side.
   * @default false
   */
  stacked?: boolean;
  /**
   * Corner radius of the data end of each bar, matching the radius tokens (`sm` is
   * --jp-radius-sm, `md` is --jp-radius-md at the default radius).
   * @default "sm"
   */
  radius?: "none" | "sm" | "md";
}

// SVG cannot read --jp-radius-*; these are the tokens' values at the default --jp-radius of 0.5rem.
const RADIUS_PX = { none: 0, sm: 4, md: 8 } as const;

/** Rounds only the end a bar grows towards, so it stays anchored square to its baseline. */
function dataEndRadius(
  radius: number,
  orientation: "vertical" | "horizontal",
): [number, number, number, number] {
  return orientation === "vertical" ? [radius, radius, 0, 0] : [0, radius, radius, 0];
}

/** Grouped, stacked or horizontal bars comparing discrete amounts across categories. */
export const BarChart = forwardRef<HTMLElement, BarChartProps>(function BarChart(props, ref) {
  const {
    data,
    categoryKey,
    series,
    orientation = "vertical",
    stacked = false,
    radius = "sm",
    height = DEFAULT_CHART_HEIGHT,
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    categoryFormatter,
    categoryLabel = "Category",
    className,
    ...rest
  } = useDefaults("BarChart", props);
  const { all, visible, hidden, toggle } = useChartSeries(series);
  const formatters = useChartFormatters({ locale, valueFormatter, categoryFormatter });
  const corners = dataEndRadius(RADIUS_PX[radius], orientation);
  const bars = visible.map((item) => (
    <Bar
      key={item.key}
      dataKey={item.key}
      name={item.label}
      isAnimationActive={false}
      style={{ fill: item.color, ...MARK_RING }}
      {...(stacked ? {} : { radius: corners })}
    />
  ));
  return (
    <ChartContainer
      ref={ref}
      width={width}
      height={height}
      series={all}
      hiddenSeries={hidden}
      onToggleSeries={toggle}
      table={seriesTable(data, categoryKey, categoryLabel, all, formatters)}
      className={cx("jp-bar-chart", className)}
      {...rest}
    >
      <RechartsBarChart
        data={data as ChartDatum[]}
        layout={orientation === "vertical" ? "horizontal" : "vertical"}
        accessibilityLayer={false}
        {...chartSize(width, height)}
      >
        <CartesianAxes
          categoryKey={categoryKey}
          formatters={formatters}
          series={all}
          layout={orientation === "vertical" ? "horizontal" : "vertical"}
        />
        {stacked ? <BarStack radius={corners}>{bars}</BarStack> : bars}
      </RechartsBarChart>
    </ChartContainer>
  );
});
