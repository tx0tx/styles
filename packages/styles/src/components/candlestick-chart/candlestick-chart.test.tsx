import { act, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CandlestickChart } from "./candlestick-chart.tsx";

type Handler = (...args: never[]) => void;

interface FakeSeries {
  kind: string;
  data: unknown[];
  options: unknown[];
}

interface FakeChart {
  element: HTMLElement;
  options: unknown;
  applied: Array<Record<string, unknown>>;
  series: FakeSeries[];
  removed: number;
  rangeHandlers: Set<Handler>;
  crosshairHandlers: Set<Handler>;
  fitContent: number;
}

// The interaction with the library is the behaviour under test, so the module is replaced
// with a fake that records every call.
const library = vi.hoisted(() => ({ charts: [] as FakeChart[] }));

vi.mock("lightweight-charts", () => ({
  ColorType: { Solid: "solid" },
  CandlestickSeries: { kind: "Candlestick" },
  HistogramSeries: { kind: "Histogram" },
  createChart: (element: HTMLElement, options: unknown) => {
    const chart: FakeChart = {
      element,
      options,
      applied: [],
      series: [],
      removed: 0,
      rangeHandlers: new Set(),
      crosshairHandlers: new Set(),
      fitContent: 0,
    };
    library.charts.push(chart);
    return {
      applyOptions: (next: Record<string, unknown>) => chart.applied.push(next),
      addSeries: (definition: { kind: string }, seriesOptions?: unknown) => {
        const series: FakeSeries = { kind: definition.kind, data: [], options: [seriesOptions] };
        chart.series.push(series);
        return {
          setData: (data: unknown[]) => {
            series.data = data;
          },
          applyOptions: (next: unknown) => series.options.push(next),
          priceScale: () => ({ applyOptions: () => {} }),
        };
      },
      timeScale: () => ({
        fitContent: () => {
          chart.fitContent += 1;
        },
        subscribeVisibleTimeRangeChange: (handler: Handler) => chart.rangeHandlers.add(handler),
        unsubscribeVisibleTimeRangeChange: (handler: Handler) =>
          chart.rangeHandlers.delete(handler),
      }),
      subscribeCrosshairMove: (handler: Handler) => chart.crosshairHandlers.add(handler),
      unsubscribeCrosshairMove: (handler: Handler) => chart.crosshairHandlers.delete(handler),
      remove: () => {
        chart.removed += 1;
      },
    };
  },
}));

const DATA = [
  { time: "2025-03-05", open: 12, high: 15, low: 11, close: 14, volume: 300 },
  { time: "2025-03-03", open: 10, high: 13, low: 9, close: 12, volume: 100 },
  { time: "2025-03-04", open: 12, high: 14, low: 10, close: 11, volume: 200 },
];

function chart(props: { showVolume?: boolean } = {}) {
  return (
    <CandlestickChart
      title="ACME"
      summary="ACME rose."
      data={DATA}
      width={400}
      height={200}
      {...props}
    />
  );
}

/**
 * The browser resolves tokens per scheme and a canvas flattens the result to pixels; jsdom does
 * neither, so the probe's colour follows data-theme and a fake 2D context reads it back.
 */
function stubResolvedColors() {
  const dark = () => document.documentElement.dataset.theme === "dark";
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
    const style = real(element, pseudo);
    if (!element.parentElement?.classList.contains("jp-candlestick-chart__host")) return style;
    return new Proxy(style, {
      get: (target, property) =>
        property === "color" ? (dark() ? "dark-ink" : "light-ink") : Reflect.get(target, property),
    });
  });
  const context = {
    fillStyle: "",
    clearRect: () => {},
    fillRect: () => {},
    getImageData: () => ({
      data: context.fillStyle === "dark-ink" ? [1, 2, 3, 255] : [250, 251, 252, 255],
    }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => context as unknown as CanvasRenderingContext2D,
  );
}

function textColor(target: FakeChart): unknown {
  const layout = target.applied.at(-1)?.layout as { textColor?: string } | undefined;
  return layout?.textColor;
}

describe("CandlestickChart", () => {
  beforeEach(() => {
    library.charts.length = 0;
    stubResolvedColors();
  });

  it("creates one chart on the host element with the requested size", () => {
    render(chart());

    expect(library.charts).toHaveLength(1);
    expect(library.charts[0]?.element).toHaveClass("jp-candlestick-chart__host");
    expect(library.charts[0]?.options).toMatchObject({ width: 400, height: 200 });
  });

  it("fills its container when no width is given", () => {
    render(<CandlestickChart title="ACME" summary="x" data={DATA} />);

    expect(library.charts[0]?.options).toMatchObject({ autoSize: true });
  });

  it("feeds candles in date order and fits them to the view", () => {
    render(chart());

    const candles = library.charts[0]?.series.find((series) => series.kind === "Candlestick");
    expect(
      (candles?.data as Array<{ time: string }> | undefined)?.map((candle) => candle.time),
    ).toEqual(["2025-03-03", "2025-03-04", "2025-03-05"]);
    expect(library.charts[0]?.fitContent).toBe(1);
  });

  it("adds a volume histogram only when asked", () => {
    const { unmount } = render(chart());
    expect(library.charts[0]?.series.map((series) => series.kind)).toEqual(["Candlestick"]);
    unmount();

    render(chart({ showVolume: true }));
    const volume = library.charts[1]?.series.find((series) => series.kind === "Histogram");
    expect(
      (volume?.data as Array<{ value: number }> | undefined)?.map((point) => point.value),
    ).toEqual([100, 200, 300]);
  });

  it("removes the chart and its listeners on unmount", () => {
    const { unmount } = render(chart());
    const created = library.charts[0] as FakeChart;
    expect(created.rangeHandlers.size).toBe(1);
    expect(created.crosshairHandlers.size).toBe(1);

    unmount();

    expect(created.removed).toBe(1);
    expect(created.rangeHandlers.size).toBe(0);
    expect(created.crosshairHandlers.size).toBe(0);
  });

  it("resolves the colours again when data-theme changes", async () => {
    render(chart());
    const created = library.charts[0] as FakeChart;
    expect(textColor(created)).toBe("rgba(250, 251, 252, 1.000)");

    act(() => {
      document.documentElement.dataset.theme = "dark";
    });

    await waitFor(() => expect(textColor(created)).toBe("rgba(1, 2, 3, 1.000)"));
  });

  it("resolves the colours again when the system colour scheme changes", () => {
    const listeners = new Set<() => void>();
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        ({
          matches: false,
          media: query,
          addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
          removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
        }) as unknown as MediaQueryList,
    );
    render(chart());
    const created = library.charts[0] as FakeChart;
    const before = created.applied.length;

    act(() => {
      for (const listener of listeners) listener();
    });

    expect(created.applied.length).toBeGreaterThan(before);
  });

  it("stops listening for scheme changes after unmount", () => {
    const listeners = new Set<() => void>();
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        ({
          matches: false,
          media: query,
          addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
          removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
        }) as unknown as MediaQueryList,
    );
    const { unmount } = render(chart());
    expect(listeners.size).toBe(1);

    unmount();

    expect(listeners.size).toBe(0);
  });

  it("lists only the candles in the visible range in the data table", () => {
    render(chart());
    const table = screen.getByRole("table", { name: "ACME" });
    expect(within(table).getAllByRole("row")).toHaveLength(4);

    act(() => {
      for (const handler of library.charts[0]?.rangeHandlers ?? []) {
        (handler as (range: { from: string; to: string }) => void)({
          from: "2025-03-04",
          to: "2025-03-05",
        });
      }
    });

    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(within(table).queryByRole("rowheader", { name: "Mar 3, 2025" })).not.toBeInTheDocument();
  });

  it("puts open, high, low and close in the data table", () => {
    render(chart());

    const row = screen.getByRole("row", { name: /Mar 4, 2025/ });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["12", "14", "10", "11"]);
  });

  it("keeps the data table but draws nothing when no canvas is available", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    render(chart());

    expect(library.charts).toHaveLength(0);
    expect(screen.getByRole("table", { name: "ACME" })).toBeInTheDocument();
  });

  it("renders on the server without creating a chart", () => {
    const html = renderToString(chart());

    expect(html).toContain("jp-candlestick-chart__host");
    expect(library.charts).toHaveLength(0);
  });
});
