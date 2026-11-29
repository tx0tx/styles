import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDisclosure } from "./use-disclosure.ts";

describe("useDisclosure", () => {
  it("starts closed by default", () => {
    const { result } = renderHook(() => useDisclosure());
    expect(result.current.open).toBe(false);
  });

  it("starts open when defaultOpen is set", () => {
    const { result } = renderHook(() => useDisclosure({ defaultOpen: true }));
    expect(result.current.open).toBe(true);
  });

  it("opens, closes and toggles", () => {
    const { result } = renderHook(() => useDisclosure());
    act(() => result.current.onOpen());
    expect(result.current.open).toBe(true);
    act(() => result.current.onClose());
    expect(result.current.open).toBe(false);
    act(() => result.current.onToggle());
    expect(result.current.open).toBe(true);
  });

  it("calls onOpenChange with the next state", () => {
    const onOpenChange = vi.fn();
    const { result } = renderHook(() => useDisclosure({ onOpenChange }));
    act(() => result.current.onToggle());
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("stays at the controlled value", () => {
    const { result } = renderHook(() => useDisclosure({ open: false }));
    act(() => result.current.onOpen());
    expect(result.current.open).toBe(false);
  });
});
