"use client";

import { forwardRef } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart as RechartsRadarChart,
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

export interface RadarChartProps extends ChartProps {
  /** One object per axis (spoke), holding the axis name and a number for each series. */
  data: ReadonlyArray<ChartDatum>;
  /** Field of each datum that holds the axis name. */
  axisKey: string;
  /** The polygons to draw. */
  series: ReadonlyArray<ChartSeries>;
  /**
   * Heading of the axis-name column in the data table.
   * @default "Axis"
   */
  categoryLabel?: string;
}

const OUTER_RADIUS = "75%";
const FILL_OPACITY = 0.18;
const LINE_WIDTH = 2;

/** Compares several measures on a shared scale, one spoke per measure; use it for profiles. */
export const RadarChart = forwardRef<HTMLElement, RadarChartProps>(function RadarChart(props, ref) {
  const {
    data,
    axisKey,
    series,
    height = DEFAULT_CHART_HEIGHT,
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    categoryFormatter,
    categoryLabel = "Axis",
    className,
    ...rest
  } = useDefaults("RadarChart", props);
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
      table={seriesTable(data, axisKey, categoryLabel, all, formatters)}
      className={cx("jp-radar-chart", className)}
      {...rest}
    >
      <RechartsRadarChart
        data={data as ChartDatum[]}
        outerRadius={OUTER_RADIUS}
        accessibilityLayer={false}
        {...chartSize(width, height)}
      >
        <PolarGrid />
        <PolarAngleAxis dataKey={axisKey} tickFormatter={formatters.category} />
        <PolarRadiusAxis tickFormatter={formatters.axis} axisLine={false} />
        <Tooltip
          isAnimationActive={false}
          content={
            <ChartTooltipContent
              series={all}
              formatValue={formatters.value}
              formatLabel={(label) => formatters.category(label)}
            />
          }
        />
        {visible.map((item) => (
          <Radar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            isAnimationActive={false}
            strokeWidth={LINE_WIDTH}
            style={{ stroke: item.color, fill: item.color, fillOpacity: FILL_OPACITY }}
            dot={{ r: 3, style: { fill: item.color, ...MARK_RING } }}
          />
        ))}
      </RechartsRadarChart>
    </ChartContainer>
  );
});
