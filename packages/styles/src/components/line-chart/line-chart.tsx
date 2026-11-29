"use client";

import { forwardRef } from "react";
import { Line, LineChart as RechartsLineChart, ReferenceArea, ReferenceLine } from "recharts";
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

export interface LineChartReferenceLine {
  /** Value on the value (y) axis where the line is drawn. */
  value: number;
  /** Text shown next to the line. */
  label?: string;
}

export interface LineChartReferenceArea {
  /** Lower bound on the value (y) axis. */
  from: number;
  /** Upper bound on the value (y) axis. */
  to: number;
  /** Text shown inside the band. */
  label?: string;
}

export interface LineChartProps extends ChartProps {
  /** One object per x position, holding the x value and a number for each series. */
  data: ReadonlyArray<ChartDatum>;
  /** Field of each datum that holds the x value. */
  xKey: string;
  /** The lines to draw. */
  series: ReadonlyArray<ChartSeries>;
  /**
   * How points are joined.
   * @default "monotone"
   */
  curve?: "linear" | "monotone" | "step" | "natural";
  /**
   * Draws a marker on every data point.
   * @default false
   */
  dots?: boolean;
  /** Horizontal lines marking targets or limits. */
  referenceLines?: ReadonlyArray<LineChartReferenceLine>;
  /** Horizontal bands marking an acceptable or notable range. */
  referenceAreas?: ReadonlyArray<LineChartReferenceArea>;
}

const LINE_WIDTH = 2;
const DOT_RADIUS = 4;
const REFERENCE_DASH = "4 4";

/** A multi-series line chart with an interactive legend and an accessible data table. */
export const LineChart = forwardRef<HTMLElement, LineChartProps>(function LineChart(props, ref) {
  const {
    data,
    xKey,
    series,
    curve = "monotone",
    dots = false,
    referenceLines = [],
    referenceAreas = [],
    height = DEFAULT_CHART_HEIGHT,
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    categoryFormatter,
    categoryLabel = "Category",
    className,
    ...rest
  } = useDefaults("LineChart", props);
  const { all, visible, hidden, toggle } = useChartSeries(series);
  const formatters = useChartFormatters({ locale, valueFormatter, categoryFormatter });
  return (
    <ChartContainer
      ref={ref}
      width={width}
      height={height}
      series={all}
      hiddenSeries={hidden}
      onToggleSeries={toggle}
      table={seriesTable(data, xKey, categoryLabel, all, formatters)}
      className={cx("jp-line-chart", className)}
      {...rest}
    >
      <RechartsLineChart
        data={data as ChartDatum[]}
        accessibilityLayer={false}
        {...chartSize(width, height)}
      >
        <CartesianAxes categoryKey={xKey} formatters={formatters} series={all} />
        {referenceAreas.map((area) => (
          <ReferenceArea
            key={`${area.from}-${area.to}`}
            y1={area.from}
            y2={area.to}
            ifOverflow="extendDomain"
            {...(area.label ? { label: area.label } : {})}
          />
        ))}
        {referenceLines.map((line) => (
          <ReferenceLine
            key={line.value}
            y={line.value}
            strokeDasharray={REFERENCE_DASH}
            ifOverflow="extendDomain"
            {...(line.label ? { label: line.label } : {})}
          />
        ))}
        {visible.map((item) => (
          <Line
            key={item.key}
            dataKey={item.key}
            name={item.label}
            type={curve}
            isAnimationActive={false}
            style={{ stroke: item.color }}
            strokeWidth={LINE_WIDTH}
            dot={dots ? { r: DOT_RADIUS, style: { fill: item.color, ...MARK_RING } } : false}
            activeDot={{ r: DOT_RADIUS, style: { fill: item.color, ...MARK_RING } }}
          />
        ))}
      </RechartsLineChart>
    </ChartContainer>
  );
});
