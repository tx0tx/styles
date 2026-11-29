"use client";

import { forwardRef } from "react";
import { Treemap as RechartsTreemap, Tooltip, type TreemapNode } from "recharts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import {
  ChartContainer,
  type ChartProps,
  ChartTooltipContent,
} from "../chart-container/chart-container.tsx";
import {
  chartColor,
  DEFAULT_CHART_HEIGHT,
  DEFAULT_LOCALE,
  MARK_RING,
  paletteIndex,
  useChartFormatters,
  useChartSeries,
} from "../chart-container/chart-utils.ts";

export type TreemapDatum = {
  /** Name of the group or item. */
  name: string;
  /** Size of a leaf item. Omit it on groups; their size is the sum of their children. */
  value?: number;
  /** Items inside a group. */
  children?: ReadonlyArray<TreemapDatum>;
};

export interface TreemapProps
  extends Omit<ChartProps, "categoryFormatter" | "categoryLabel" | "legendLabel"> {
  /** The groups, each holding items; a flat list of items works too. */
  data: ReadonlyArray<TreemapDatum>;
  /**
   * Heading of the item column in the data table.
   * @default "Item"
   */
  itemLabel?: string;
  /**
   * Heading of the group column in the data table.
   * @default "Group"
   */
  groupLabel?: string;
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
  /**
   * Accessible name of the legend group.
   * @default "Groups"
   */
  legendLabel?: string;
}

const NODE_GAP = 2;
const MIN_LABEL_WIDTH = 56;
const MIN_LABEL_HEIGHT = 24;
const LABEL_INSET = 6;

function sizeOf(node: TreemapDatum): number {
  if (!node.children) return node.value ?? 0;
  return node.children.reduce((sum, child) => sum + sizeOf(child), 0);
}

/** Nested rectangles sized by value, for part-to-whole across two levels of hierarchy. */
export const Treemap = forwardRef<HTMLElement, TreemapProps>(function Treemap(props, ref) {
  const {
    data,
    itemLabel = "Item",
    groupLabel = "Group",
    valueLabel = "Value",
    shareLabel = "Share",
    legendLabel = "Groups",
    height = DEFAULT_CHART_HEIGHT,
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    className,
    ...rest
  } = useDefaults("Treemap", props);
  const { all, hidden, toggle } = useChartSeries(data.map((group) => ({ key: group.name })));
  const formatters = useChartFormatters({
    locale,
    valueFormatter,
    categoryFormatter: undefined,
  });
  const shown = data.filter((group) => !hidden.has(group.name));
  const colorIndexOf = new Map(all.map((item) => [item.key, item.colorIndex]));
  const total = data.reduce((sum, group) => sum + sizeOf(group), 0);
  const share = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });

  const rows = data.flatMap((group) =>
    group.children
      ? group.children.map((child) => [group.name, child.name, sizeOf(child)] as const)
      : [[group.name, group.name, sizeOf(group)] as const],
  );

  function renderTile(node: TreemapNode) {
    const isLeaf = !node.children || node.children.length === 0;
    if (node.depth < 1 || !isLeaf) return <g />;
    const groupName = node.depth === 1 ? node.name : String(node.root?.name ?? node.name);
    const colorIndex = colorIndexOf.get(groupName) ?? paletteIndex(node.index);
    const fitsLabel = node.width >= MIN_LABEL_WIDTH && node.height >= MIN_LABEL_HEIGHT;
    return (
      <g>
        <rect
          className="jp-treemap__tile"
          x={node.x}
          y={node.y}
          width={node.width}
          height={node.height}
          style={{ fill: chartColor(colorIndex), ...MARK_RING }}
        />
        {fitsLabel ? (
          <text
            className="jp-treemap__label"
            x={node.x + LABEL_INSET}
            y={node.y + LABEL_INSET}
            dominantBaseline="hanging"
          >
            {node.name}
          </text>
        ) : null}
      </g>
    );
  }

  return (
    <ChartContainer
      ref={ref}
      width={width}
      height={height}
      series={all}
      hiddenSeries={hidden}
      onToggleSeries={toggle}
      legendLabel={legendLabel}
      table={{
        columns: [groupLabel, itemLabel, valueLabel, shareLabel],
        rows: rows.map(([group, item, value]) => [
          group,
          item,
          formatters.value(value),
          share.format(total === 0 ? 0 : value / total),
        ]),
      }}
      className={cx("jp-treemap", className)}
      {...rest}
    >
      <RechartsTreemap
        data={shown}
        dataKey="value"
        nameKey="name"
        isAnimationActive={false}
        nodeGap={NODE_GAP}
        content={renderTile}
        width={width ?? "100%"}
        height={height}
      >
        <Tooltip
          isAnimationActive={false}
          content={<ChartTooltipContent series={all} formatValue={formatters.value} />}
        />
      </RechartsTreemap>
    </ChartContainer>
  );
});
