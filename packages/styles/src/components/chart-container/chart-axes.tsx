import { CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltipContent } from "./chart-container.tsx";
import type { ChartFormatters, ResolvedSeries } from "./chart-utils.ts";

const TICK_MARGIN = 8;

export interface CartesianAxesProps {
  /** Field holding the category (or x) value. */
  categoryKey: string;
  formatters: ChartFormatters;
  /** Every series, so tooltip entries keep their colour while others are hidden. */
  series: ReadonlyArray<ResolvedSeries>;
  /** `vertical` puts the categories on the y axis, as in a horizontal bar chart. */
  layout?: "horizontal" | "vertical";
}

/** Grid, axes and tooltip shared by the cartesian charts. */
export function CartesianAxes({
  categoryKey,
  formatters,
  series,
  layout = "horizontal",
}: CartesianAxesProps) {
  const vertical = layout === "vertical";
  return (
    <>
      <CartesianGrid vertical={vertical} horizontal={!vertical} />
      {vertical ? (
        <>
          <XAxis type="number" tickFormatter={formatters.axis} tickMargin={TICK_MARGIN} />
          <YAxis
            type="category"
            dataKey={categoryKey}
            tickFormatter={formatters.category}
            width="auto"
            tickLine={false}
          />
        </>
      ) : (
        <>
          <XAxis
            dataKey={categoryKey}
            tickFormatter={formatters.category}
            tickMargin={TICK_MARGIN}
            tickLine={false}
          />
          <YAxis tickFormatter={formatters.axis} width="auto" axisLine={false} tickLine={false} />
        </>
      )}
      <Tooltip
        isAnimationActive={false}
        content={
          <ChartTooltipContent
            series={series}
            formatValue={formatters.value}
            formatLabel={(label) => formatters.category(label)}
          />
        }
      />
    </>
  );
}
