import {
  AXES,
  type Axis,
  type AxisId,
  BASE_ID,
  type BaseId,
  isBaseId,
  type Picks,
  PRESET_IDS,
  type PresetId,
  picksFor,
} from "./candidates.ts";

export type Answer = "a" | "b" | "keep";
export type Side = "a" | "b";

/** Everything the picker remembers. The picks are derived by replaying the answers. */
export interface PickerState {
  /** The theme the rounds start from. `null` until one is chosen. */
  base: BaseId | null;
  answers: readonly Answer[];
  /** The user asked for the results before the last round. */
  finished: boolean;
}

export interface Match {
  axis: AxisId;
  a: string;
  b: string;
  /** 1-based match number within the round. */
  number: number;
  /** How many matches the round takes when nobody skips. */
  of: number;
}

export interface Progress {
  picks: Picks;
  /** Index of the round being played; the number of rounds once all are decided. */
  roundIndex: number;
  /** Axes already decided, in order. */
  decided: readonly AxisId[];
  match: Match | null;
  complete: boolean;
}

export const initialState: PickerState = { base: null, answers: [], finished: false };

const ANSWER_CODES: Record<Answer, string> = { a: "a", b: "b", keep: "k" };
const CODE_ANSWERS = Object.fromEntries(
  Object.entries(ANSWER_CODES).map(([answer, code]) => [code, answer as Answer]),
);

/**
 * Plays the answers against the rounds. Within a round the candidates run as a knockout: the
 * first two meet, the winner goes to the back of the queue, and the last one standing wins.
 */
export function replay(state: PickerState): Progress {
  let picks: Picks = picksFor(state.base ?? BASE_ID);
  const decided: AxisId[] = [];
  let cursor = 0;

  for (const axis of AXES) {
    let queue = axis.candidates.map((candidate) => candidate.id);
    let number = 1;
    while (queue.length > 1) {
      const answer = state.answers[cursor];
      const [a, b, ...rest] = queue as [string, string, ...string[]];
      if (answer === undefined) {
        const match = { axis: axis.id, a, b, number, of: axis.candidates.length - 1 };
        return { picks, roundIndex: decided.length, decided, match, complete: false };
      }
      cursor += 1;
      if (answer === "keep") {
        queue = [picks[axis.id]];
        break;
      }
      queue = [...rest, answer === "a" ? a : b];
      number += 1;
    }
    picks = { ...picks, [axis.id]: queue[0] ?? picks[axis.id] };
    decided.push(axis.id);
  }
  return { picks, roundIndex: AXES.length, decided, match: null, complete: true };
}

export function isFinished(state: PickerState): boolean {
  return state.finished || replay(state).complete;
}

export function start(state: PickerState, base: BaseId): PickerState {
  return { ...state, base, answers: [], finished: false };
}

export function choose(state: PickerState, side: Side): PickerState {
  if (state.base === null || isFinished(state)) return state;
  return { ...state, answers: [...state.answers, side] };
}

/** Skips the rest of the current round and keeps whatever is selected now. */
export function keepCurrent(state: PickerState): PickerState {
  if (state.base === null || isFinished(state)) return state;
  return { ...state, answers: [...state.answers, "keep"] };
}

export function finish(state: PickerState): PickerState {
  return state.base === null ? state : { ...state, finished: true };
}

/** Takes back the last step. From the first round it returns to the start screen. */
export function undo(state: PickerState): PickerState {
  if (state.base === null) return state;
  if (state.finished && !replay(state).complete) return { ...state, finished: false };
  if (state.answers.length === 0) return initialState;
  return { ...state, answers: state.answers.slice(0, -1), finished: false };
}

/** The round being played, or `undefined` on the start and results screens. */
export function currentAxis(state: PickerState): Axis | undefined {
  const { match } = replay(state);
  return match ? AXES.find((axis) => axis.id === match.axis) : undefined;
}

export const ROUTE = "/theme-picker";

export interface HashState {
  state: PickerState;
  /** A preset shown beside the result. */
  compare: PresetId | undefined;
}

/** `/theme-picker?from=precise&a=abk&done=1&vs=warm`. The route stays readable and shareable. */
export function encodeRoute(state: PickerState, compare?: PresetId): string {
  if (state.base === null) return ROUTE;
  const params = new URLSearchParams({ from: state.base });
  if (state.answers.length > 0) {
    params.set("a", state.answers.map((answer) => ANSWER_CODES[answer]).join(""));
  }
  if (state.finished) params.set("done", "1");
  if (compare) params.set("vs", compare);
  return `${ROUTE}?${params.toString()}`;
}

export function decodeRoute(route: string): HashState {
  const query = route.split("?")[1];
  if (query === undefined) return { state: initialState, compare: undefined };
  const params = new URLSearchParams(query);
  const from = params.get("from") ?? "";
  if (!isBaseId(from)) return { state: initialState, compare: undefined };
  const answers = [...(params.get("a") ?? "")].flatMap((code) => {
    const answer = CODE_ANSWERS[code];
    return answer ? [answer] : [];
  });
  const vs = params.get("vs") ?? "";
  const compare = (PRESET_IDS as readonly string[]).includes(vs) ? (vs as PresetId) : undefined;
  return {
    state: { base: from, answers, finished: params.get("done") === "1" },
    compare,
  };
}
