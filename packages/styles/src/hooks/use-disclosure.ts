import { useCallback, useMemo } from "react";
import { useControllableState } from "./use-controllable-state.ts";

export interface UseDisclosureOptions {
  /** Controlled open state. */
  open?: boolean | undefined;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called with the next open state whenever it changes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
}

export interface UseDisclosureResult {
  /** Whether the disclosed content is open. */
  open: boolean;
  /** Opens the content. */
  onOpen: () => void;
  /** Closes the content. */
  onClose: () => void;
  /** Flips the open state. */
  onToggle: () => void;
  /** Sets the open state directly. */
  setOpen: (open: boolean) => void;
}

/** Tracks an open/closed state for dialogs, popovers and collapsible regions. */
export function useDisclosure({
  open,
  defaultOpen = false,
  onOpenChange,
}: UseDisclosureOptions = {}): UseDisclosureResult {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const onOpen = useCallback(() => setOpen(true), [setOpen]);
  const onClose = useCallback(() => setOpen(false), [setOpen]);
  const onToggle = useCallback(() => setOpen((previous) => !previous), [setOpen]);

  return useMemo(
    () => ({ open: isOpen, onOpen, onClose, onToggle, setOpen }),
    [isOpen, onOpen, onClose, onToggle, setOpen],
  );
}
