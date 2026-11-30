import { waitFor } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

/** Elements that open a popup or disclosure when clicked. */
export const POPUP_TRIGGER_SELECTOR =
  '[aria-haspopup]:not([aria-haspopup="false"]), button[aria-expanded="false"]';
// Already open, or unable to open: clicking them proves nothing.
const SKIPPED_SELECTOR =
  ':disabled, [aria-disabled="true"], [data-disabled], [aria-expanded="true"]';
const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';

/** Enabled, closed popup triggers under `root`, in document order. */
export function popupTriggers(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(POPUP_TRIGGER_SELECTOR)).filter(
    (element) => !element.matches(SKIPPED_SELECTOR),
  );
}

function triggerName(trigger: HTMLElement): string {
  return (
    trigger.getAttribute("aria-label") ||
    trigger.textContent?.trim() ||
    trigger.tagName.toLowerCase()
  );
}

// Base UI Select sets aria-expanded a moment after its portal mounts, so wait on the
// trigger's own state rather than on something appearing in the body.
function isOpen(trigger: HTMLElement): boolean {
  const expanded = trigger.getAttribute("aria-expanded");
  if (expanded !== null) return expanded === "true";
  return document.querySelector(DIALOG_SELECTOR) !== null;
}

/** Clicks a trigger and resolves once its popup is open; rejects naming the trigger otherwise. */
export async function openPopup(user: UserEvent, trigger: HTMLElement): Promise<void> {
  await user.click(trigger);
  await waitFor(() => {
    if (!isOpen(trigger)) throw new Error(`${triggerName(trigger)} did not open`);
  });
}
