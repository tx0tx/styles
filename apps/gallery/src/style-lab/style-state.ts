import { useSyncExternalStore } from "react";
import type { DirectionId } from "./directions.ts";

interface StyleState {
  /** The direction last opened in the Style lab. */
  direction: DirectionId;
  /** Whether the whole gallery wears that direction. */
  chrome: boolean;
}

let state: StyleState = { direction: "emberglass", chrome: false };
const listeners = new Set<() => void>();

function emit(next: StyleState): void {
  if (next.direction === state.direction && next.chrome === state.chrome) return;
  state = next;
  for (const listener of listeners) listener();
}

export function setDirection(direction: DirectionId): void {
  emit({ ...state, direction });
}

export function setChrome(chrome: boolean): void {
  emit({ ...state, chrome });
}

export function useStyleState(): StyleState {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => state,
    () => state,
  );
}
