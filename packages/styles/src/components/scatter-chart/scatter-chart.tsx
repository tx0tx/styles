"use client";

import { forwardRef } from "react";
import {
  CartesianGrid,
  ScatterChart as RechartsScatterChart,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import {
  ChartContainer,
  type ChartProps,
  ChartTooltipContent,
} from "../chart-container/chart-container.tsx";
import {
  type ChartSeries,
  chartSize,
  DEFAULT_CHART_HEIGHT,
  DEFAULT_LOCALE,
  MARK_RING,
  useChartFormatters,
  useChartSeries,
} from "../chart-container/chart-utils.ts";

export interface ScatterPoint {
  /** Position on the x axis. */
  x: number;
  /** Position on the y axis. */
  y: number;
  /** Optional third dimension, encoded as the area of the dot. */
  size?: number;
}

export interface ScatterGroup extends ChartSeries {
  /** The points of this group. */
  points: ReadonlyArray<ScatterPoint>;
}

export interface ScatterChartProps extends Omit<ChartProps, "categoryLabel" | "categoryFormatter"> {
  /** The groups of points; each gets its own colour and legend entry. */
  groups: ReadonlyArray<ScatterGroup>;
  /** Name of the x axis, used on the axis, in tooltips and in the table. */
  xLabel: string;
  /** Name of the y axis, used in tooltips and in the table. */
  yLabel: string;
  /** Name of the size dimension. Setting it turns on size encoding. */
  sizeLabel?: string;
  /**
   * Heading of the group column in the data table.
   * @default "Group"
   */
  groupLabel?: string;
  /** Formats x values in axis ticks and tooltips. Defaults to `valueFormatter`. */
  xFormatter?: (value: number) => string;
}

const DOT_AREA_RANGE: [number, number] = [48, 400];
const FIXED_DOT_AREA = 80;
const POINT_OPACITY = 0.8;

/** Plots points on two numeric axes, with an optional size dimension, grouped by colour. */
export const ScatterChart = forwardRef<HTMLElement, ScatterChartProps>(
  function ScatterChart(props, ref) {
    const {
      groups,
      xLabel,
      yLabel,
      sizeLabel,
      xFormatter,
      groupLabel = "Group",
      height = DEFAULT_CHART_HEIGHT,
      width,
      locale = DEFAULT_LOCALE,
      valueFormatter,
      className,
      ...rest
    } = useDefaults("ScatterChart", props);
    const { all, hidden, toggle } = useChartSeries(groups);
    const formatters = useChartFormatters({
      locale,
      valueFormatter,
      categoryFormatter: undefined,
    });
    const formatX = xFormatter ?? formatters.axis;
    const columns = [groupLabel, xLabel, yLabel, ...(sizeLabel ? [sizeLabel] : [])];
    return (
      <ChartContainer
        ref={ref}
        width={width}
        height={height}
        series={all}
        hiddenSeries={hidden}
        onToggleSeries={toggle}
        table={{
          columns,
          rows: groups.flatMap((group) =>
            group.points.map((point) => [
              group.label ?? group.key,
              (xFormatter ?? formatters.value)(point.x),
              formatters.value(point.y),
              ...(sizeLabel ? [point.size === undefined ? "" : formatters.value(point.size)] : []),
            ]),
          ),
        }}
        className={cx("jp-scatter-chart", className)}
        {...rest}
      >
        <RechartsScatterChart accessibilityLayer={false} {...chartSize(width, height)}>
          <CartesianGrid />
          <XAxis
            type="number"
            dataKey="x"
            name={xLabel}
            tickFormatter={formatX}
            tickMargin={8}
            tickLine={false}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={yLabel}
            tickFormatter={formatters.axis}
            width="auto"
            axisLine={false}
            tickLine={false}
          />
          <ZAxis
            type="number"
            dataKey="size"
            name={sizeLabel ?? ""}
            range={sizeLabel ? DOT_AREA_RANGE : [FIXED_DOT_AREA, FIXED_DOT_AREA]}
          />
          <Tooltip
            isAnimationActive={false}
            cursor={{ strokeDasharray: "4 4" }}
            content={<ChartTooltipContent series={all} formatValue={formatters.value} />}
          />
          {groups.map((group, index) => {
            const item = all[index];
            if (!item || hidden.has(item.key)) return null;
            return (
              <Scatter
                key={item.key}
                name={item.label}
                data={group.points as ScatterPoint[]}
                isAnimationActive={false}
                style={{ fill: item.color, fillOpacity: POINT_OPACITY, ...MARK_RING }}
              />
            );
          })}
        </RechartsScatterChart>
      </ChartContainer>
    );
  },
);
