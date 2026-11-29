"use client";

import {
  CandlestickSeries,
  createChart,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { ChartContainer, type ChartProps } from "../chart-container/chart-container.tsx";
import {
  DEFAULT_CHART_HEIGHT,
  DEFAULT_LOCALE,
  useChartFormatters,
} from "../chart-container/chart-utils.ts";
import {
  candleOptions,
  canvasAvailable,
  chartOptions,
  readPalette,
  watchColorScheme,
} from "./candlestick-theme.ts";

export interface Candle {
  /** Trading day as an ISO date, `YYYY-MM-DD`. */
  time: string;
  /** Price at the open. */
  open: number;
  /** Highest price. */
  high: number;
  /** Lowest price. */
  low: number;
  /** Price at the close. */
  close: number;
  /** Traded volume, drawn as a histogram when `showVolume` is set. */
  volume?: number;
}

export interface CandlestickLabels {
  /** Heading of the date column. */
  date: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
}

export interface CandlestickChartProps
  extends Omit<ChartProps, "categoryFormatter" | "categoryLabel" | "showLegend" | "legendLabel"> {
  /** One candle per trading day. Days must be unique; order is normalised for you. */
  data: ReadonlyArray<Candle>;
  /**
   * Draws volume as a histogram under the candles. Candles without a volume are skipped.
   * @default false
   */
  showVolume?: boolean;
  /**
   * Column headings of the data table and prefixes of the hover readout. Each defaults to its
   * English name ("Date", "Open", "High", "Low", "Close", "Volume"); override to translate.
   */
  labels?: Partial<CandlestickLabels>;
}

const VOLUME_PANE_TOP = 0.78;
const MS_PER_SECOND = 1000;
const DEFAULT_LABELS: CandlestickLabels = {
  date: "Date",
  open: "Open",
  high: "High",
  low: "Low",
  close: "Close",
  volume: "Volume",
};

interface ChartHandles {
  chart: IChartApi;
  candles: ISeriesApi<"Candlestick">;
  volume: ISeriesApi<"Histogram"> | null;
}

/** Normalises the time values lightweight-charts reports back to an ISO date. */
function isoDay(time: Time): string {
  if (typeof time === "string") return time;
  if (typeof time === "number") {
    return new Date((time as UTCTimestamp) * MS_PER_SECOND).toISOString().slice(0, 10);
  }
  const { year, month, day } = time;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** OHLC candles with an optional volume histogram, drawn on canvas with lightweight-charts. */
export const CandlestickChart = forwardRef<HTMLElement, CandlestickChartProps>(
  function CandlestickChart(props, ref) {
    const {
      data,
      showVolume = false,
      labels,
      height = DEFAULT_CHART_HEIGHT,
      width,
      locale = DEFAULT_LOCALE,
      valueFormatter,
      className,
      ...rest
    } = useDefaults("CandlestickChart", props);
    const host = useRef<HTMLDivElement>(null);
    const [handles, setHandles] = useState<ChartHandles | null>(null);
    const [range, setRange] = useState<{ from: string; to: string } | null>(null);
    const [hovered, setHovered] = useState<Candle | null>(null);
    const text = { ...DEFAULT_LABELS, ...labels };
    const formatters = useChartFormatters({ locale, valueFormatter, categoryFormatter: undefined });
    const sorted = useMemo(() => [...data].sort((a, b) => a.time.localeCompare(b.time)), [data]);
    const day = useMemo(
      () => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }),
      [locale],
    );
    const volumeFormat = useMemo(() => new Intl.NumberFormat(locale), [locale]);
    const formatDay = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));

    useEffect(() => {
      const element = host.current;
      if (!element || !canvasAvailable()) return;
      const chart = createChart(element, {
        height,
        ...(width === undefined ? { autoSize: true } : { width }),
      });
      const candles = chart.addSeries(CandlestickSeries);
      const volume = showVolume
        ? chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceScaleId: "" })
        : null;
      volume?.priceScale().applyOptions({ scaleMargins: { top: VOLUME_PANE_TOP, bottom: 0 } });
      setHandles({ chart, candles, volume });
      return () => {
        chart.remove();
        setHandles(null);
      };
    }, [height, width, showVolume]);

    useEffect(() => {
      const element = host.current;
      if (!handles || !element) return;
      const { chart, candles, volume } = handles;

      // Colours are baked into the canvas, so they are resolved again whenever the scheme changes.
      const applyTheme = () => {
        const palette = readPalette(element);
        chart.applyOptions(chartOptions(palette));
        candles.applyOptions(candleOptions(palette));
        volume?.setData(
          sorted.flatMap((candle) =>
            candle.volume === undefined
              ? []
              : [
                  {
                    time: candle.time,
                    value: candle.volume,
                    color: candle.close >= candle.open ? palette.upVolume : palette.downVolume,
                  },
                ],
          ),
        );
      };
      candles.setData(
        sorted.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })),
      );
      applyTheme();
      chart.timeScale().fitContent();

      const onRange = (visible: { from: Time; to: Time } | null) =>
        setRange(visible ? { from: isoDay(visible.from), to: isoDay(visible.to) } : null);
      const onCrosshair = (event: { time?: Time }) =>
        setHovered(
          event.time === undefined
            ? null
            : (sorted.find((candle) => candle.time === isoDay(event.time as Time)) ?? null),
        );
      chart.timeScale().subscribeVisibleTimeRangeChange(onRange);
      chart.subscribeCrosshairMove(onCrosshair);
      const stopWatching = watchColorScheme(element, applyTheme);
      return () => {
        stopWatching();
        chart.timeScale().unsubscribeVisibleTimeRangeChange(onRange);
        chart.unsubscribeCrosshairMove(onCrosshair);
      };
    }, [handles, sorted]);

    const visibleRows = range
      ? sorted.filter((candle) => candle.time >= range.from && candle.time <= range.to)
      : sorted;
    const withVolume = showVolume && sorted.some((candle) => candle.volume !== undefined);

    return (
      <ChartContainer
        ref={ref}
        width={width}
        height={height}
        table={{
          columns: [
            text.date,
            text.open,
            text.high,
            text.low,
            text.close,
            ...(withVolume ? [text.volume] : []),
          ],
          rows: visibleRows.map((candle) => [
            formatDay(candle.time),
            formatters.value(candle.open),
            formatters.value(candle.high),
            formatters.value(candle.low),
            formatters.value(candle.close),
            ...(withVolume
              ? [candle.volume === undefined ? "" : volumeFormat.format(candle.volume)]
              : []),
          ]),
        }}
        className={cx("jp-candlestick-chart", className)}
        {...rest}
      >
        <div ref={host} className="jp-candlestick-chart__host" />
        {hovered ? (
          <div className="jp-candlestick-chart__readout">
            <span>{formatDay(hovered.time)}</span>
            <span>{`${text.open} ${formatters.value(hovered.open)}`}</span>
            <span>{`${text.high} ${formatters.value(hovered.high)}`}</span>
            <span>{`${text.low} ${formatters.value(hovered.low)}`}</span>
            <span>{`${text.close} ${formatters.value(hovered.close)}`}</span>
          </div>
        ) : null}
      </ChartContainer>
    );
  },
);
