import { useCallback, useEffect, useRef, useState } from "react";

/** How long `copied` stays true after a successful copy. */
export const DEFAULT_COPIED_DURATION_MS = 2000;

export type ClipboardStatus = "idle" | "copied" | "failed";

export interface UseClipboardOptions {
  /**
   * Milliseconds the `copied` and `failed` statuses last before returning to `idle`.
   * @default 2000
   */
  duration?: number;
  /** Called with the error when the clipboard is unavailable or the write is rejected. */
  onError?: ((error: Error) => void) | undefined;
}

export interface UseClipboardResult {
  /** `copied` or `failed` for `duration` after a copy attempt, otherwise `idle`. */
  status: ClipboardStatus;
  /** Writes text to the clipboard. Resolves to whether it succeeded; never rejects. */
  copy: (text: string) => Promise<boolean>;
  /** Returns to `idle` immediately. */
  reset: () => void;
}

/**
 * Copies text with the async Clipboard API and exposes a short-lived status. Failure (insecure
 * context, denied permission) is reported through `status` and `onError`, not thrown.
 */
export function useClipboard({
  duration = DEFAULT_COPIED_DURATION_MS,
  onError,
}: UseClipboardOptions = {}): UseClipboardResult {
  const [status, setStatus] = useState<ClipboardStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const show = useCallback(
    (next: ClipboardStatus) => {
      clearTimeout(timer.current);
      setStatus(next);
      timer.current = setTimeout(() => setStatus("idle"), duration);
    },
    [duration],
  );

  const copy = useCallback(
    async (text: string) => {
      try {
        if (!navigator.clipboard) throw new Error("The Clipboard API is not available here.");
        await navigator.clipboard.writeText(text);
      } catch (cause) {
        const error = cause instanceof Error ? cause : new Error(String(cause));
        if (mounted.current) show("failed");
        onErrorRef.current?.(error);
        return false;
      }
      if (mounted.current) show("copied");
      return true;
    },
    [show],
  );

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    setStatus("idle");
  }, []);

  return { status, copy, reset };
}
