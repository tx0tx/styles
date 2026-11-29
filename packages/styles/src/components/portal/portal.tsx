"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface PortalProps {
  /** Content to render outside the parent DOM tree. */
  children?: ReactNode;
  /**
   * Element to render into. `null` or omitted renders into `document.body`.
   * @default document.body
   */
  container?: HTMLElement | null;
}

const subscribeNever = () => () => {};

/** Renders children into another part of the DOM, such as `document.body`. Renders nothing on the server. */
export function Portal(props: PortalProps) {
  const { children, container } = useDefaults("Portal", props);
  // False on the server and during hydration, so the first client render matches the server HTML.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  if (!mounted) return null;
  return createPortal(children, container ?? document.body);
}
