import { useSyncExternalStore } from "react";
import { BASE_PICKS, type Picks } from "./candidates.ts";

interface AppliedState {
  /** The picks the picker last settled on. */
  picks: Picks;
  /** Whether the whole gallery wears them. */
  chrome: boolean;
}

let state: AppliedState = { picks: BASE_PICKS, chrome: false };
const listeners = new Set<() => void>();

function emit(next: AppliedState): void {
  if (next.chrome === state.chrome && next.picks === state.picks) return;
  state = next;
  for (const listener of listeners) listener();
}

export function setPicks(picks: Picks): void {
  const same = Object.keys(picks).every(
    (key) => picks[key as keyof Picks] === state.picks[key as keyof Picks],
  );
  if (!same) emit({ ...state, picks });
}

export function setChrome(chrome: boolean): void {
  emit({ ...state, chrome });
}

export function useAppliedTheme(): AppliedState {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => state,
    () => state,
  );
}
