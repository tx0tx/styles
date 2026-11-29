"use client";

import { forwardRef, useId } from "react";
import { Area, AreaChart as RechartsAreaChart } from "recharts";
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
  seriesTable,
  useChartFormatters,
  useChartSeries,
} from "../chart-container/chart-utils.ts";

export interface AreaChartProps extends ChartProps {
  /** One object per x position, holding the x value and a number for each series. */
  data: ReadonlyArray<ChartDatum>;
  /** Field of each datum that holds the x value. */
  xKey: string;
  /** The areas to draw, bottom to top when stacked. */
  series: ReadonlyArray<ChartSeries>;
  /**
   * Stacks the series so the top edge is their total. Overlapping areas are drawn otherwise.
   * @default false
   */
  stacked?: boolean;
  /**
   * How points are joined.
   * @default "monotone"
   */
  curve?: "linear" | "monotone" | "step" | "natural";
}

const LINE_WIDTH = 2;
const FILL_TOP_OPACITY = 0.4;
const FILL_BOTTOM_OPACITY = 0.04;
const STACK_ID = "stack";

/** A filled line chart, stacked or overlapping, with a gradient built from each series colour. */
export const AreaChart = forwardRef<HTMLElement, AreaChartProps>(function AreaChart(props, ref) {
  const {
    data,
    xKey,
    series,
    stacked = false,
    curve = "monotone",
    height = DEFAULT_CHART_HEIGHT,
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    categoryFormatter,
    categoryLabel = "Category",
    className,
    ...rest
  } = useDefaults("AreaChart", props);
  const { all, visible, hidden, toggle } = useChartSeries(series);
  const formatters = useChartFormatters({ locale, valueFormatter, categoryFormatter });
  // useId yields colons, which break `url(#id)` references.
  const gradientPrefix = `jp-area-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <ChartContainer
      ref={ref}
      width={width}
      height={height}
      series={all}
      hiddenSeries={hidden}
      onToggleSeries={toggle}
      table={seriesTable(data, xKey, categoryLabel, all, formatters)}
      className={cx("jp-area-chart", className)}
      {...rest}
    >
      <RechartsAreaChart
        data={data as ChartDatum[]}
        accessibilityLayer={false}
        {...chartSize(width, height)}
      >
        <defs>
          {visible.map((item) => (
            <linearGradient
              key={item.key}
              id={`${gradientPrefix}-${item.colorIndex}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" style={{ stopColor: item.color, stopOpacity: FILL_TOP_OPACITY }} />
              <stop
                offset="100%"
                style={{ stopColor: item.color, stopOpacity: FILL_BOTTOM_OPACITY }}
              />
            </linearGradient>
          ))}
        </defs>
        <CartesianAxes categoryKey={xKey} formatters={formatters} series={all} />
        {visible.map((item) => (
          <Area
            key={item.key}
            dataKey={item.key}
            name={item.label}
            type={curve}
            isAnimationActive={false}
            style={{ stroke: item.color }}
            strokeWidth={LINE_WIDTH}
            fill={`url(#${gradientPrefix}-${item.colorIndex})`}
            {...(stacked ? { stackId: STACK_ID } : {})}
          />
        ))}
      </RechartsAreaChart>
    </ChartContainer>
  );
});
