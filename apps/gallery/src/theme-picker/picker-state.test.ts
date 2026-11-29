import { themePresets } from "@jplimack/styles/themes";
import { describe, expect, it } from "vitest";
import { AXES, BASE_ID, BASE_PICKS, type Picks, PRESET_IDS, PRESETS } from "./candidates.ts";
import { contrastReport, failures } from "./contrast.ts";
import {
  choose,
  decodeRoute,
  encodeRoute,
  finish,
  initialState,
  isFinished,
  keepCurrent,
  type PickerState,
  replay,
  start,
  undo,
} from "./picker-state.ts";
import { buildThemeOptions, exportCss } from "./theme-spec.ts";

const started = start(initialState, BASE_ID);

function play(state: PickerState, answers: readonly ("a" | "b" | "keep")[]): PickerState {
  return answers.reduce(
    (current, answer) => (answer === "keep" ? keepCurrent(current) : choose(current, answer)),
    state,
  );
}

describe("choosing a side", () => {
  it("starts the first round with the first two moods", () => {
    const { match } = replay(started);
    expect(match).toMatchObject({ axis: "mood", a: "paper", b: "midnight", number: 1, of: 4 });
  });

  it("keeps A and puts the winner at the back of the knockout", () => {
    const { match } = replay(play(started, ["a"]));
    expect(match).toMatchObject({ axis: "mood", a: "mono", b: "warm", number: 2 });
  });

  it("updates the theme options with the knockout winner", () => {
    // paper v midnight -> midnight; mono v warm -> warm; cool v midnight -> cool; warm v cool -> warm
    const state = play(started, ["b", "b", "a", "a"]);
    const progress = replay(state);
    expect(progress.picks.mood).toBe("warm");
    expect(progress.match?.axis).toBe("type");
    expect(buildThemeOptions(progress.picks).tokens?.["color-bg"]).toMatchObject({
      light: "#faf6ee",
    });
  });

  it("changes the options when B is chosen instead of A", () => {
    const first = replay(play(started, ["a", "a", "a", "a"])).picks;
    const second = replay(play(started, ["b", "b", "b", "b"])).picks;
    expect(buildThemeOptions(first)).not.toEqual(buildThemeOptions(second));
  });

  it("ends the round early when the current choice is kept", () => {
    const progress = replay(play(started, ["keep"]));
    expect(progress.picks.mood).toBe(BASE_PICKS.mood);
    expect(progress.match?.axis).toBe("type");
  });

  it("completes after every round and ignores further answers", () => {
    const state = play(started, Array(AXES.length).fill("keep"));
    expect(replay(state).complete).toBe(true);
    expect(choose(state, "a")).toBe(state);
  });

  it("starts from a preset's choices", () => {
    const progress = replay(start(initialState, "studio"));
    expect(progress.picks).toEqual(PRESETS.studio.picks);
  });

  it("shows the results early on request", () => {
    expect(isFinished(finish(started))).toBe(true);
  });
});

describe("undo", () => {
  it("takes back the last answer", () => {
    const state = play(started, ["b", "a"]);
    expect(undo(state).answers).toEqual(["b"]);
    expect(replay(undo(state)).match).toEqual(replay(play(started, ["b"])).match);
  });

  it("reopens a round that was skipped part way through", () => {
    const state = play(started, ["b", "keep"]);
    expect(replay(state).match?.axis).toBe("type");
    expect(replay(undo(state)).match).toMatchObject({ axis: "mood", number: 2 });
  });

  it("leaves the results before taking back an answer", () => {
    const state = finish(play(started, ["a"]));
    expect(undo(state)).toEqual({ ...state, finished: false });
  });

  it("returns to the start screen from the first round", () => {
    expect(undo(started)).toEqual(initialState);
  });
});

describe("the route", () => {
  it("round-trips a state with answers, results and a compared preset", () => {
    const state: PickerState = {
      base: "swiss",
      answers: ["a", "b", "keep", "b"],
      finished: true,
    };
    expect(decodeRoute(encodeRoute(state, "studio"))).toEqual({ state, compare: "studio" });
  });

  it("restores the same picks after a reload", () => {
    const state = play(start(initialState, "terminal"), ["b", "a", "keep", "b", "b"]);
    const restored = decodeRoute(encodeRoute(state)).state;
    expect(replay(restored).picks).toEqual(replay(state).picks);
  });

  it("falls back to the start screen for an unknown source or no query", () => {
    expect(decodeRoute("/theme-picker").state).toEqual(initialState);
    expect(decodeRoute("/theme-picker?from=nope&a=ab").state).toEqual(initialState);
  });

  it("drops answer codes it does not know", () => {
    expect(decodeRoute("/theme-picker?from=base&a=a%3Fb").state.answers).toEqual(["a", "b"]);
  });
});

describe("accessibility", () => {
  const themes: [string, Picks][] = [
    ["base", BASE_PICKS],
    ...PRESET_IDS.map((id): [string, Picks] => [id, PRESETS[id].picks]),
  ];

  it.each(themes)("%s passes contrast in light and dark", (_name, picks) => {
    expect(failures(contrastReport(picks)).map((row) => row.id)).toEqual([]);
  });

  it("every candidate of every axis passes on top of every preset", () => {
    const failing = PRESET_IDS.flatMap((preset) =>
      AXES.flatMap((axis) =>
        axis.candidates.flatMap((candidate) => {
          const picks = { ...PRESETS[preset].picks, [axis.id]: candidate.id };
          return failures(contrastReport(picks)).map(
            (row) => `${preset} + ${axis.id}=${candidate.id}: ${row.id}`,
          );
        }),
      ),
    );
    expect(failing).toEqual([]);
  });
});

describe("the library presets", () => {
  it.each(PRESET_IDS)("%s is what the picker builds from its picks", (id) => {
    expect({ ...buildThemeOptions(PRESETS[id].picks), name: id }).toEqual(themePresets[id].options);
  });
});

describe("the presets", () => {
  it("differ from each other on at least three of the seven axes", () => {
    for (const a of PRESET_IDS) {
      for (const b of PRESET_IDS) {
        if (a >= b) continue;
        const differing = AXES.filter(
          (axis) => PRESETS[a].picks[axis.id] !== PRESETS[b].picks[axis.id],
        );
        expect(differing.length, `${a} vs ${b}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("export character tokens that reproduce the look", () => {
    const css = exportCss(PRESETS.swiss.picks);
    expect(css).toContain("--jp-rule-width: 3px");
    expect(css).toContain("--jp-case-label: uppercase");
    expect(css).toContain("--jp-font-label:");
  });
});
