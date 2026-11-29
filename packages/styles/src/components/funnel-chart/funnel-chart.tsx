"use client";

import { forwardRef } from "react";
import {
  Funnel,
  LabelList,
  FunnelChart as RechartsFunnelChart,
  Tooltip,
  Trapezoid,
  type TrapezoidProps,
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
  useChartFormatters,
} from "../chart-container/chart-utils.ts";

export interface FunnelStage {
  /** Name of the stage, e.g. "Visited pricing". */
  name: string;
  /** How many reached this stage. Later stages should not exceed earlier ones. */
  value: number;
}

export interface FunnelChartProps
  extends Omit<ChartProps, "categoryFormatter" | "showLegend" | "legendLabel"> {
  /** The stages from widest to narrowest. */
  data: ReadonlyArray<FunnelStage>;
  /**
   * Heading of the stage-name column in the data table.
   * @default "Stage"
   */
  categoryLabel?: string;
  /**
   * Heading of the value column in the data table.
   * @default "Value"
   */
  valueLabel?: string;
  /**
   * Heading of the conversion column in the data table.
   * @default "Of first stage"
   */
  conversionLabel?: string;
  /**
   * Heading of the step column in the data table.
   * @default "From previous"
   */
  stepLabel?: string;
}

const FIRST_COLOR = 1;
const STAGE_OPACITY_STEP = 0.14;
const MIN_STAGE_OPACITY = 0.4;

/** Stages of a process from widest to narrowest, labelled with conversion from the first stage. */
export const FunnelChart = forwardRef<HTMLElement, FunnelChartProps>(
  function FunnelChart(props, ref) {
    const {
      data,
      conversionLabel = "Of first stage",
      stepLabel = "From previous",
      categoryLabel = "Stage",
      valueLabel = "Value",
      height = DEFAULT_CHART_HEIGHT,
      width,
      locale = DEFAULT_LOCALE,
      valueFormatter,
      className,
      ...rest
    } = useDefaults("FunnelChart", props);
    const formatters = useChartFormatters({
      locale,
      valueFormatter,
      categoryFormatter: undefined,
    });
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
    const ratio = (part: number, whole: number) => percent.format(whole === 0 ? 0 : part / whole);
    const first = data[0]?.value ?? 0;
    const stages = data.map((stage, index) => ({
      ...stage,
      caption: `${stage.name}: ${formatters.value(stage.value)} (${ratio(stage.value, first)})`,
      opacity: Math.max(1 - index * STAGE_OPACITY_STEP, MIN_STAGE_OPACITY),
    }));
    return (
      <ChartContainer
        ref={ref}
        width={width}
        height={height}
        showLegend={false}
        table={{
          columns: [categoryLabel, valueLabel, conversionLabel, stepLabel],
          rows: data.map((stage, index) => [
            stage.name,
            formatters.value(stage.value),
            ratio(stage.value, first),
            index === 0 ? "" : ratio(stage.value, data[index - 1]?.value ?? 0),
          ]),
        }}
        className={cx("jp-funnel-chart", className)}
        {...rest}
      >
        <RechartsFunnelChart accessibilityLayer={false} {...chartSize(width, height)}>
          <Tooltip
            isAnimationActive={false}
            content={<ChartTooltipContent formatValue={formatters.value} />}
          />
          <Funnel
            data={stages}
            dataKey="value"
            nameKey="name"
            isAnimationActive={false}
            shape={(props) => (
              <Trapezoid
                {...(props as TrapezoidProps)}
                style={{
                  fill: chartColor(FIRST_COLOR),
                  fillOpacity: (props.payload as { opacity?: number } | undefined)?.opacity ?? 1,
                  ...MARK_RING,
                }}
              />
            )}
          >
            <LabelList dataKey="caption" position="center" className="jp-funnel-chart__label" />
          </Funnel>
        </RechartsFunnelChart>
      </ChartContainer>
    );
  },
);
