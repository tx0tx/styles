import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useControllableState } from "./use-controllable-state.ts";

describe("useControllableState", () => {
  it("keeps its own state when uncontrolled", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: "a" }));
    act(() => result.current[1]("b"));
    expect(result.current[0]).toBe("b");
  });

  it("reports changes to onChange when uncontrolled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
    act(() => result.current[1](2));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("follows the value prop and ignores internal updates when controlled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState({ value: "fixed", defaultValue: "a", onChange }),
    );
    act(() => result.current[1]("other"));
    expect(result.current[0]).toBe("fixed");
    expect(onChange).toHaveBeenCalledWith("other");
  });

  it("passes the previous value to an updater function", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 1 }));
    act(() => result.current[1]((previous) => previous + 1));
    act(() => result.current[1]((previous) => previous + 1));
    expect(result.current[0]).toBe(3);
  });

  it("treats a controlled value that changes between renders as the source of truth", () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: string }) => useControllableState({ value, defaultValue: "a" }),
      { initialProps: { value: "x" } },
    );
    rerender({ value: "y" });
    expect(result.current[0]).toBe("y");
  });
});
