"use client";

import { useEffect, useState } from "react";

export interface CommandPaletteShortcutState {
  /** Whether the palette is open. Pass it to `CommandPalette`. */
  open: boolean;
  /** Updates `open`. Pass it to `CommandPalette`. */
  onOpenChange: (open: boolean) => void;
}

/**
 * Keeps the palette's open state and toggles it on Cmd+key (macOS) or Ctrl+key, `K` by default.
 * Spread the result onto CommandPalette. The listener is removed when the component unmounts.
 */
export function useCommandPaletteShortcut(key = "k"): CommandPaletteShortcutState {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const wanted = key.toLowerCase();
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === wanted) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [key]);

  return { open, onOpenChange: setOpen };
}
