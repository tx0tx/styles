import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useClipboard } from "./use-clipboard.ts";

const SHORT_DURATION_MS = 20;

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
}

describe("useClipboard", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "clipboard");
  });

  it("writes the text and reports copied", async () => {
    const writeText = vi.fn(async () => {});
    stubClipboard(writeText);
    const { result } = renderHook(() => useClipboard());
    let ok = false;
    await act(async () => {
      ok = await result.current.copy("npm i @jplimack/styles");
    });
    expect(writeText).toHaveBeenCalledWith("npm i @jplimack/styles");
    expect(ok).toBe(true);
    expect(result.current.status).toBe("copied");
  });

  it("returns to idle after the duration", async () => {
    stubClipboard(async () => {});
    const { result } = renderHook(() => useClipboard({ duration: SHORT_DURATION_MS }));
    await act(async () => {
      await result.current.copy("x");
    });
    await waitFor(() => expect(result.current.status).toBe("idle"));
  });

  it("reports failed and calls onError when the write is rejected", async () => {
    const onError = vi.fn();
    stubClipboard(async () => {
      throw new Error("denied");
    });
    const { result } = renderHook(() => useClipboard({ onError }));
    let ok = true;
    await act(async () => {
      ok = await result.current.copy("x");
    });
    expect(ok).toBe(false);
    expect(result.current.status).toBe("failed");
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "denied" }));
  });

  it("reports failed when the Clipboard API is missing", async () => {
    const onError = vi.fn();
    const { result } = renderHook(() => useClipboard({ onError }));
    await act(async () => {
      await result.current.copy("x");
    });
    expect(result.current.status).toBe("failed");
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("clears its timer on unmount", async () => {
    stubClipboard(async () => {});
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const { result, unmount } = renderHook(() => useClipboard());
    await act(async () => {
      await result.current.copy("x");
    });
    clearSpy.mockClear();
    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });

  it("does not update state when the copy resolves after unmount", async () => {
    let resolveWrite: () => void = () => {};
    stubClipboard(() => new Promise<void>((resolve) => (resolveWrite = resolve)));
    const { result, unmount } = renderHook(() => useClipboard());
    let pending: Promise<boolean> = Promise.resolve(false);
    act(() => {
      pending = result.current.copy("x");
    });
    unmount();
    resolveWrite();
    await expect(pending).resolves.toBe(true);
  });

  it("reset returns to idle immediately", async () => {
    stubClipboard(async () => {});
    const { result } = renderHook(() => useClipboard());
    await act(async () => {
      await result.current.copy("x");
    });
    act(() => result.current.reset());
    expect(result.current.status).toBe("idle");
  });
});
