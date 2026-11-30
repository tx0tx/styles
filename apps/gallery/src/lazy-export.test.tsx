import { render, screen } from "@testing-library/react";
import { forwardRef, Suspense } from "react";
import { describe, expect, it, vi } from "vitest";
import { lazyExport } from "./lazy-export.ts";
import { ErrorBoundary } from "./ui.tsx";

const Basic = () => <p>basic</p>;
const Missing = () => <p>missing</p>;
const Wrapped = forwardRef<HTMLParagraphElement>(function Wrapped(_props, ref) {
  return <p ref={ref}>wrapped</p>;
});

describe("lazyExport", () => {
  it("renders the named export once the module loads", async () => {
    const Example = lazyExport("a", () => Promise.resolve({ Basic }), "Basic", Missing);
    render(
      <Suspense fallback={null}>
        <Example />
      </Suspense>,
    );
    expect(await screen.findByText("basic")).toBeInTheDocument();
    expect(screen.queryByText("missing")).toBeNull();
  });

  it.each([
    ["b1", {}],
    ["b2", { Basic: "not a component" }],
  ])("renders the fallback when the export is missing (%s)", async (key, module) => {
    const Example = lazyExport(key, () => Promise.resolve(module), "Basic", Missing);
    render(
      <Suspense fallback={null}>
        <Example />
      </Suspense>,
    );
    expect(await screen.findByText("missing")).toBeInTheDocument();
    expect(screen.queryByText("basic")).toBeNull();
  });

  it("renders a forwardRef export", async () => {
    const Example = lazyExport("e", () => Promise.resolve({ Wrapped }), "Wrapped", Missing);
    render(
      <Suspense fallback={null}>
        <Example />
      </Suspense>,
    );
    expect(await screen.findByText("wrapped")).toBeInTheDocument();
    expect(screen.queryByText("missing")).toBeNull();
  });

  it("lets a failed load reach the error boundary", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Example = lazyExport("d", () => Promise.reject(new Error("boom")), "Basic", Missing);
    render(
      <ErrorBoundary>
        <Suspense fallback={null}>
          <Example />
        </Suspense>
      </ErrorBoundary>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This preview failed to render: boom",
    );
  });

  it("returns the same component for the same key and name", async () => {
    const load = vi.fn(() => Promise.resolve({ Basic }));
    const First = lazyExport("c", load, "Basic", Missing);
    const Second = lazyExport("c", load, "Basic", Missing);
    const Other = lazyExport("c", load, "Other", Missing);
    expect(First).toBe(Second);
    expect(Other).not.toBe(First);
    render(
      <Suspense fallback={null}>
        <First />
        <Second />
      </Suspense>,
    );
    expect(await screen.findAllByText("basic")).toHaveLength(2);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
