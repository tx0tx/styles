"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type KeyboardEvent,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface FocusTrapProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Whether Tab is trapped. Turning it off releases the trap.
   * @default true
   */
  active?: boolean;
  /**
   * Return focus to the element that had it before the trap activated, when it deactivates or unmounts.
   * @default true
   */
  restoreFocus?: boolean;
}

const TABBABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not(:disabled)",
  "input:not(:disabled):not([type='hidden'])",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "summary",
  "[contenteditable='true']",
  "[tabindex]",
].join(",");

function tabbablesIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0,
  );
}

/** Keeps Tab and Shift+Tab inside its children while active, then returns focus to where it was. */
export const FocusTrap = forwardRef<HTMLDivElement, FocusTrapProps>(function FocusTrap(props, ref) {
  const {
    active = true,
    restoreFocus = true,
    className,
    onKeyDown,
    ...rest
  } = useDefaults("FocusTrap", props);
  const containerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);

  useEffect(() => {
    const container = containerRef.current;
    if (!active || !container) return;
    const previouslyFocused = document.activeElement;
    if (!container.contains(previouslyFocused)) {
      (tabbablesIn(container)[0] ?? container).focus();
    }
    return () => {
      if (
        restoreFocus &&
        previouslyFocused instanceof HTMLElement &&
        previouslyFocused.isConnected
      ) {
        previouslyFocused.focus();
      }
    };
  }, [active, restoreFocus]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const container = containerRef.current;
    if (!active || event.key !== "Tab" || event.defaultPrevented || !container) return;
    const tabbables = tabbablesIn(container);
    const first = tabbables[0];
    const last = tabbables[tabbables.length - 1];
    if (!first || !last) {
      event.preventDefault();
      container.focus();
      return;
    }
    const current = document.activeElement;
    if (event.shiftKey && (current === first || current === container)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: it listens for Tab bubbling up from the focusable content inside it
    <div
      ref={containerRef}
      // Focusable only by script, so focus has somewhere to land when there is nothing tabbable.
      tabIndex={-1}
      className={cx("jp-focus-trap", className)}
      onKeyDown={handleKeyDown}
      {...rest}
    />
  );
});
