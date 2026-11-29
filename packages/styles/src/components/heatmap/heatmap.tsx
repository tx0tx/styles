"use client";

import { type CSSProperties, forwardRef, type KeyboardEvent, useRef, useState } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { ChartContainer, type ChartProps } from "../chart-container/chart-container.tsx";
import { DEFAULT_LOCALE, useChartFormatters } from "../chart-container/chart-utils.ts";

export interface HeatmapProps
  extends Omit<
    ChartProps,
    "height" | "categoryFormatter" | "categoryLabel" | "showLegend" | "legendLabel"
  > {
  /** Row names, top to bottom. */
  rows: ReadonlyArray<string>;
  /** Column names, left to right. */
  columns: ReadonlyArray<string>;
  /** One array per row with one value per column; `null` marks a missing value. */
  values: ReadonlyArray<ReadonlyArray<number | null>>;
  /**
   * Prints each value inside its cell.
   * @default false
   */
  showValues?: boolean;
  /** Value at the low end of the scale. Defaults to the smallest value. */
  min?: number;
  /** Value at the high end of the scale. Defaults to the largest value. */
  max?: number;
  /**
   * Announced for a cell without a value.
   * @default "No data"
   */
  emptyLabel?: string;
  /**
   * Names the low end of the colour scale.
   * @default "Low"
   */
  lowLabel?: string;
  /**
   * Names the high end of the colour scale.
   * @default "High"
   */
  highLabel?: string;
}

const CELL_WIDTH = 56;
const CELL_HEIGHT = 36;
const CELL_GAP = 2;
const ROW_GUTTER = 96;
const COLUMN_GUTTER = 28;
const LABEL_OFFSET = 8;
/** Cells above this share of the scale are dark enough to need light label text. */
const STRONG_SHARE = 0.65;

interface Position {
  row: number;
  column: number;
}

/** A grid of cells whose colour encodes a value, with keyboard navigation and announced values. */
export const Heatmap = forwardRef<HTMLElement, HeatmapProps>(function Heatmap(props, ref) {
  const {
    rows,
    columns,
    values,
    showValues = false,
    min,
    max,
    emptyLabel = "No data",
    lowLabel = "Low",
    highLabel = "High",
    width,
    locale = DEFAULT_LOCALE,
    valueFormatter,
    title,
    className,
    ...rest
  } = useDefaults("Heatmap", props);
  const formatters = useChartFormatters({
    locale,
    valueFormatter,
    categoryFormatter: undefined,
  });
  const svgRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<Position>({ row: 0, column: 0 });

  const present = values.flat().filter((value): value is number => value !== null);
  const low = min ?? Math.min(...present);
  const high = max ?? Math.max(...present);
  const span = high - low;
  const shareOf = (value: number) =>
    span === 0 ? 1 : Math.min(Math.max((value - low) / span, 0), 1);

  const viewWidth = ROW_GUTTER + columns.length * CELL_WIDTH;
  const viewHeight = COLUMN_GUTTER + rows.length * CELL_HEIGHT;

  function moveTo(next: Position) {
    setActive(next);
    svgRef.current?.querySelector<SVGElement>(`[data-cell="${next.row}-${next.column}"]`)?.focus();
  }

  function onKeyDown(event: KeyboardEvent<SVGElement>, { row, column }: Position) {
    const lastRow = rows.length - 1;
    const lastColumn = columns.length - 1;
    const moves: Record<string, Position> = {
      ArrowRight: { row, column: Math.min(column + 1, lastColumn) },
      ArrowLeft: { row, column: Math.max(column - 1, 0) },
      ArrowDown: { row: Math.min(row + 1, lastRow), column },
      ArrowUp: { row: Math.max(row - 1, 0), column },
      Home: { row, column: 0 },
      End: { row, column: lastColumn },
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    moveTo(next);
  }

  return (
    <ChartContainer
      ref={ref}
      title={title}
      width={width}
      plotAccessible
      className={cx("jp-heatmap", className)}
      {...rest}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA grid pattern with roving focus, drawn in SVG; a table element cannot host it. */}
      <svg
        ref={svgRef}
        className="jp-heatmap__svg"
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the WAI-ARIA grid pattern with roving focus, drawn in SVG.
        role="grid"
        aria-label={title}
        aria-rowcount={rows.length}
        aria-colcount={columns.length}
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      >
        {columns.map((column, columnIndex) => (
          // biome-ignore lint/a11y/noAriaHiddenOnFocusable: SVG text is never focusable; it is hidden because the cell labels already carry the same text.
          <text
            key={column}
            className="jp-heatmap__axis"
            aria-hidden="true"
            x={ROW_GUTTER + columnIndex * CELL_WIDTH + CELL_WIDTH / 2}
            y={COLUMN_GUTTER - LABEL_OFFSET}
            textAnchor="middle"
          >
            {column}
          </text>
        ))}
        {rows.map((row, rowIndex) => (
          // biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA grid pattern needs role=row on an SVG group.
          <g key={row} role="row" aria-rowindex={rowIndex + 1}>
            {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: SVG text is never focusable; it is hidden because the cell labels already carry the same text. */}
            <text
              className="jp-heatmap__axis"
              aria-hidden="true"
              x={ROW_GUTTER - LABEL_OFFSET}
              y={COLUMN_GUTTER + rowIndex * CELL_HEIGHT + CELL_HEIGHT / 2}
              textAnchor="end"
              dominantBaseline="central"
            >
              {row}
            </text>
            {columns.map((column, columnIndex) => {
              const value = values[rowIndex]?.[columnIndex] ?? null;
              const share = value === null ? null : shareOf(value);
              const x = ROW_GUTTER + columnIndex * CELL_WIDTH;
              const y = COLUMN_GUTTER + rowIndex * CELL_HEIGHT;
              const position = { row: rowIndex, column: columnIndex };
              const isActive = active.row === rowIndex && active.column === columnIndex;
              return (
                <g key={column}>
                  {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA grid pattern needs role=gridcell on an SVG rect. */}
                  <rect
                    className="jp-heatmap__cell"
                    role="gridcell"
                    aria-colindex={columnIndex + 1}
                    aria-label={`${row}, ${column}: ${value === null ? emptyLabel : formatters.value(value)}`}
                    data-cell={`${rowIndex}-${columnIndex}`}
                    data-empty={value === null ? "" : undefined}
                    tabIndex={isActive ? 0 : -1}
                    x={x + CELL_GAP / 2}
                    y={y + CELL_GAP / 2}
                    width={CELL_WIDTH - CELL_GAP}
                    height={CELL_HEIGHT - CELL_GAP}
                    style={share === null ? undefined : ({ "--_share": share } as CSSProperties)}
                    onFocus={() => setActive(position)}
                    onKeyDown={(event) => onKeyDown(event, position)}
                  />
                  {showValues && value !== null ? (
                    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: SVG text is never focusable; it is hidden because the cell labels already carry the same text.
                    <text
                      className="jp-heatmap__value"
                      aria-hidden="true"
                      data-strong={share !== null && share >= STRONG_SHARE ? "" : undefined}
                      x={x + CELL_WIDTH / 2}
                      y={y + CELL_HEIGHT / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {formatters.value(value)}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <div className="jp-heatmap__scale">
        <span>{`${lowLabel} ${formatters.axis(low)}`}</span>
        <span className="jp-heatmap__ramp" aria-hidden="true" />
        <span>{`${highLabel} ${formatters.axis(high)}`}</span>
      </div>
    </ChartContainer>
  );
});
