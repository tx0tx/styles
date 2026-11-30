import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_COPIED_DURATION_MS } from "../../hooks/use-clipboard.ts";
import { CopyButton } from "./copy-button.tsx";

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

describe("CopyButton", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "clipboard");
    vi.useRealTimers();
  });

  it("writes value to the clipboard when clicked", async () => {
    const writeText = vi.fn(async () => {});
    stubClipboard(writeText);
    render(<CopyButton value="pnpm add x" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("pnpm add x");
  });

  it("shows the copied label and announces it in a live region", async () => {
    stubClipboard(async () => {});
    render(<CopyButton value="x" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByRole("button", { name: "Copied" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Copied");
  });

  it("calls onCopy with the value after a successful copy", async () => {
    stubClipboard(async () => {});
    const onCopy = vi.fn();
    render(<CopyButton value="abc" onCopy={onCopy} />);
    await userEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(onCopy).toHaveBeenCalledWith("abc"));
  });

  it("returns to the idle label exactly when the duration ends", async () => {
    // Only the timers: React's act() and the clipboard promise must keep running for real.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let written: Promise<void> = Promise.resolve();
    stubClipboard(() => {
      written = Promise.resolve();
      return written;
    });
    render(<CopyButton value="x" />);
    // userEvent and findBy* wait on a real setTimeout(0) inside Testing Library, which never fires under
    // faked timers, so this test clicks with fireEvent. useClipboard awaited `written` first, so by the
    // time this await resumes it has already set the copied status.
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    await act(async () => {
      await written;
    });
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(DEFAULT_COPIED_DURATION_MS - 1);
    });
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("shows a failed state and calls onCopyError when the write is denied", async () => {
    stubClipboard(async () => {
      throw new Error("NotAllowedError");
    });
    const onCopy = vi.fn();
    const onCopyError = vi.fn();
    render(<CopyButton value="x" onCopy={onCopy} onCopyError={onCopyError} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    const failed = await screen.findByRole("button", { name: "Copy failed" });
    expect(failed.getAttribute("data-tone")).toBe("danger");
    expect(screen.getByRole("status").textContent).toBe("Copy failed");
    expect(onCopyError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "NotAllowedError" }),
    );
    expect(onCopy).not.toHaveBeenCalled();
  });

  it("fails visibly when the Clipboard API is unavailable", async () => {
    const onCopyError = vi.fn();
    render(<CopyButton value="x" onCopyError={onCopyError} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByRole("button", { name: "Copy failed" })).toBeTruthy();
    expect(onCopyError).toHaveBeenCalledTimes(1);
  });

  it("uses translated labels", async () => {
    stubClipboard(async () => {});
    render(<CopyButton value="x" label="Kopieren" copiedLabel="Kopiert" />);
    await userEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    expect(await screen.findByRole("button", { name: "Kopiert" })).toBeTruthy();
  });

  it("names an icon-only button with the current label", async () => {
    stubClipboard(async () => {});
    render(<CopyButton value="x" iconOnly label="Copy API key" copiedLabel="API key copied" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy API key" }));
    expect(await screen.findByRole("button", { name: "API key copied" })).toBeTruthy();
  });

  it("clears its timer when unmounted during the copied state", async () => {
    stubClipboard(async () => {});
    const { unmount } = render(<CopyButton value="x" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    await screen.findByRole("button", { name: "Copied" });
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });
});
