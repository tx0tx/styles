import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sticky } from "./sticky.tsx";

type Callback = (entries: Array<Partial<IntersectionObserverEntry>>) => void;

function stubObserver() {
  let callback: Callback = () => {};
  class FakeObserver {
    constructor(cb: Callback) {
      callback = cb;
    }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  return (entry: Partial<IntersectionObserverEntry>) => act(() => callback([entry]));
}

describe("Sticky", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is not stuck before the sentinel leaves the viewport", () => {
    stubObserver();
    render(<Sticky>Bar</Sticky>);
    expect(screen.getByText("Bar")).not.toHaveAttribute("data-stuck");
  });

  it("is stuck once the sentinel scrolls out above the viewport", () => {
    const notify = stubObserver();
    render(<Sticky>Bar</Sticky>);
    notify({ isIntersecting: false, boundingClientRect: { top: -10 } as DOMRectReadOnly });
    expect(screen.getByText("Bar")).toHaveAttribute("data-stuck");
  });

  it("is not stuck while the sentinel is below the viewport", () => {
    const notify = stubObserver();
    render(<Sticky>Bar</Sticky>);
    notify({ isIntersecting: false, boundingClientRect: { top: 900 } as DOMRectReadOnly });
    expect(screen.getByText("Bar")).not.toHaveAttribute("data-stuck");
  });

  it("renders without IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Sticky>Bar</Sticky>);
    expect(screen.getByText("Bar")).toBeInTheDocument();
  });
});
