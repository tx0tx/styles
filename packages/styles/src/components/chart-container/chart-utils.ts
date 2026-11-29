import { useCallback, useMemo, useState } from "react";

/** Plot height used by every chart that does not set one. */
export const DEFAULT_CHART_HEIGHT = 280;

/** Locale used until one is set, so server and client format identically. */
export const DEFAULT_LOCALE = "en-US";

/** The number of `--jp-chart-*` tokens; a series beyond the eighth reuses the cycle. */
const PALETTE_SIZE = 8;

/** One data series: which field it plots and which token paints it. */
export interface ChartSeries {
  /** Name of the data field this series plots. */
  key: string;
  /** Name shown in the legend, tooltip and data table. Defaults to `key`. */
  label?: string;
  /**
   * Chart colour token (1 to 8) that paints the series. Defaults to the series position, so
   * a colour stays with its series when others are hidden.
   */
  color?: number;
}

/** A series with its label and colour resolved. */
export interface ResolvedSeries {
  key: string;
  label: string;
  /** 1-based index of the `--jp-chart-*` token. */
  colorIndex: number;
  /** CSS value for use in `style` props, e.g. `var(--jp-chart-1)`. */
  color: string;
}

/** The CSS value of a chart colour token. */
export function chartColor(colorIndex: number): string {
  return `var(--jp-chart-${colorIndex})`;
}

/** The 1-based token index for the nth item of a palette, wrapping after the eighth. */
export function paletteIndex(position: number): number {
  return (position % PALETTE_SIZE) + 1;
}

export function resolveSeries(series: ReadonlyArray<ChartSeries>): ResolvedSeries[] {
  return series.map((item, position) => {
    const colorIndex = item.color ?? paletteIndex(position);
    return {
      key: item.key,
      label: item.label ?? item.key,
      colorIndex,
      color: chartColor(colorIndex),
    };
  });
}

/** Tracks which series the legend has switched off. Colours are resolved before filtering. */
export function useChartSeries(series: ReadonlyArray<ChartSeries>) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const all = useMemo(() => resolveSeries(series), [series]);
  const visible = useMemo(() => all.filter((item) => !hidden.has(item.key)), [all, hidden]);
  const toggle = useCallback((key: string) => {
    setHidden((previous) => {
      const next = new Set(previous);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);
  return { all, visible, hidden, toggle };
}

export interface ChartFormatterOptions {
  locale: string;
  valueFormatter: ((value: number) => string) | undefined;
  categoryFormatter: ((value: string | number) => string) | undefined;
}

export interface ChartFormatters {
  /** Full-precision value for tooltips and the data table. */
  value: (value: number) => string;
  /** Compact value for axis ticks, where space is tight. */
  axis: (value: number) => string;
  category: (value: string | number) => string;
}

/** Number and category formatting through `Intl`, unless the caller supplies formatters. */
export function useChartFormatters({
  locale,
  valueFormatter,
  categoryFormatter,
}: ChartFormatterOptions): ChartFormatters {
  return useMemo(() => {
    const full = new Intl.NumberFormat(locale);
    const compact = new Intl.NumberFormat(locale, { notation: "compact" });
    return {
      value: valueFormatter ?? ((value) => full.format(value)),
      axis: valueFormatter ?? ((value) => compact.format(value)),
      category: categoryFormatter ?? ((value) => String(value)),
    };
  }, [locale, valueFormatter, categoryFormatter]);
}

/** Table content for the accessible data fallback. */
export interface ChartTableData {
  columns: ReadonlyArray<string>;
  rows: ReadonlyArray<ReadonlyArray<string>>;
}

type Datum = Record<string, unknown>;

/** A row per datum: the formatted category, then one formatted value per series. */
export function seriesTable(
  data: ReadonlyArray<Datum>,
  categoryKey: string,
  categoryLabel: string,
  series: ReadonlyArray<ResolvedSeries>,
  formatters: ChartFormatters,
): ChartTableData {
  return {
    columns: [categoryLabel, ...series.map((item) => item.label)],
    rows: data.map((datum) => [
      formatters.category(datum[categoryKey] as string | number),
      ...series.map((item) => formatCell(datum[item.key], formatters.value)),
    ]),
  };
}

export function formatCell(value: unknown, format: (value: number) => string): string {
  return typeof value === "number" ? format(value) : "";
}

/** Recharts sizing: fixed when a width is given, otherwise fill the container. */
export function chartSize(
  width: number | undefined,
  height: number,
): { width: number | "100%"; height: number; responsive?: true } {
  return width === undefined ? { width: "100%", height, responsive: true } : { width, height };
}

/** Ring that separates overlapping marks from each other and from the surface. */
export const MARK_RING = { stroke: "var(--jp-color-surface)", strokeWidth: 2 } as const;

/** One row of chart data: a category or x value plus a number per series. */
export type ChartDatum = Record<string, string | number | null>;
