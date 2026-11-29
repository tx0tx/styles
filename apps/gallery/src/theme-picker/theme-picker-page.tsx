import { Badge, Button, Switch, useTheme } from "@jplimack/styles";
import { type ReactNode, useEffect, useId, useMemo, useState } from "react";
import { CodeBlock } from "../ui.tsx";
import {
  AXES,
  BASE_ID,
  type BaseId,
  findCandidate,
  PAIRINGS,
  type Picks,
  PRESET_IDS,
  PRESETS,
  type PresetId,
  picksFor,
} from "./candidates.ts";
import { contrastReport, failures } from "./contrast.ts";
import { useGoogleFonts } from "./fonts.ts";
import {
  choose,
  decodeRoute,
  encodeRoute,
  finish,
  isFinished,
  keepCurrent,
  type PickerState,
  type Progress,
  replay,
  type Side,
  start,
  undo,
} from "./picker-state.ts";
import { setChrome, setPicks, useAppliedTheme } from "./picker-store.ts";
import { Showcase } from "./showcase.tsx";
import { exportCss, exportTypeScript, labNotes, themeScopeProps } from "./theme-spec.ts";
import "./picker.css";
import "./lab-overrides.css";

const SIDE_KEYS: Record<string, Side> = { ArrowLeft: "a", ArrowRight: "b" };

function pairingsFor(picks: Picks, extra: readonly Picks[] = []): string[] {
  return [picks, ...extra].map((entry) => entry.pairing);
}

function typingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
  );
}

/** A themed region, painted with the theme's page colour. */
function Scoped({
  picks,
  children,
  className,
}: {
  picks: Picks;
  children: ReactNode;
  className?: string;
}) {
  const scope = themeScopeProps(picks);
  return (
    <div {...scope} className={`pk-scope ${scope.className} ${className ?? ""}`.trim()}>
      {children}
    </div>
  );
}

interface ChoiceProps {
  side: Side;
  label: string;
  detail: string;
  picks: Picks;
  onChoose: () => void;
}

/** One side of a match: a large button over an inert preview of the theme. */
function Choice({ side, label, detail, picks, onChoose }: ChoiceProps) {
  const id = useId();
  const letter = side.toUpperCase();
  return (
    <div className="pk-choice" data-side={side}>
      <button
        type="button"
        className="pk-choice__button"
        onClick={onChoose}
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-detail`}
      >
        <span className="pk-choice__key" aria-hidden="true">
          {letter}
        </span>
        <span className="pk-choice__text">
          <span className="pk-choice__name" id={`${id}-name`}>
            Choose {letter}: {label}
          </span>
          <span className="pk-choice__detail" id={`${id}-detail`}>
            {detail}
          </span>
        </span>
        <span className="pk-choice__hint" aria-hidden="true">
          {side === "a" ? "←" : "→"}
        </span>
      </button>
      <div className="pk-choice__preview" inert aria-hidden="true">
        <Showcase picks={picks} compact />
      </div>
    </div>
  );
}

function StartTile({
  id,
  name,
  tagline,
  onStart,
}: {
  id: BaseId;
  name: string;
  tagline: string;
  onStart: (id: BaseId) => void;
}) {
  const picks = picksFor(id);
  return (
    <div className="pk-start">
      <button type="button" className="pk-start__button" onClick={() => onStart(id)}>
        <span className="pk-start__name">Start from {name}</span>
        <span className="pk-start__tagline">{tagline}</span>
      </button>
      <Scoped picks={picks} className="pk-start__preview">
        <div inert aria-hidden="true" className="pk-start__sample">
          <span className="pk-start__title">{name}</span>
          <span className="pk-start__figures">128 deploys</span>
          <span className="pk-row">
            <Button size="sm">Deploy</Button>
            <Badge tone="success" dot size="sm">
              Live
            </Badge>
          </span>
        </div>
      </Scoped>
    </div>
  );
}

function StartScreen({ onStart }: { onStart: (id: BaseId) => void }) {
  return (
    <section aria-labelledby="pk-start-title">
      <h2 id="pk-start-title" className="pk-section-title">
        Start from a preset or from neutral
      </h2>
      <p className="pk-muted">
        Seven rounds follow, one question each: typeface, neutrals, accent, corners, density,
        elevation and surface. Every round shows the same screen twice and you keep the one you
        prefer. Skip any round to keep what you have.
      </p>
      <div className="pk-starts">
        <StartTile
          id={BASE_ID}
          name="Neutral"
          tagline="The library defaults: Inter, blue, hairlines."
          onStart={onStart}
        />
        {PRESET_IDS.map((id) => (
          <StartTile
            key={id}
            id={id}
            name={PRESETS[id].name}
            tagline={PRESETS[id].tagline}
            onStart={onStart}
          />
        ))}
      </div>
    </section>
  );
}

function Steps({ progress }: { progress: Progress }) {
  return (
    <ol className="pk-steps" aria-label="Rounds">
      {AXES.map((axis, index) => {
        const current = index === progress.roundIndex;
        const decided = index < progress.roundIndex;
        return (
          <li
            key={axis.id}
            className="pk-steps__item"
            data-state={decided ? "done" : current ? "current" : "todo"}
            aria-current={current ? "step" : undefined}
          >
            <span className="pk-steps__name">{axis.title}</span>
            <span className="pk-steps__value">
              {decided || current ? findCandidate(axis.id, progress.picks[axis.id]).label : "Later"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

interface RoundProps {
  progress: Progress;
  onChoose: (side: Side) => void;
  onKeep: () => void;
  onUndo: () => void;
  onFinish: () => void;
}

function RoundScreen({ progress, onChoose, onKeep, onUndo, onFinish }: RoundProps) {
  const { match } = progress;
  const axis = AXES.find((candidate) => candidate.id === match?.axis);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || typingTarget(event.target)) return;
      const side = SIDE_KEYS[event.key];
      if (side) {
        event.preventDefault();
        onChoose(side);
      } else if (event.key === "s" || event.key === "S") onKeep();
      else if (event.key === "Backspace") onUndo();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onChoose, onKeep, onUndo]);

  if (!match || !axis) return null;
  const a = findCandidate(match.axis, match.a);
  const b = findCandidate(match.axis, match.b);
  const withCandidate = (id: string): Picks => ({ ...progress.picks, [match.axis]: id });

  return (
    <section aria-labelledby="pk-round-title">
      <div
        className="pk-bar"
        role="progressbar"
        aria-label="Rounds finished"
        aria-valuemin={0}
        aria-valuemax={AXES.length}
        aria-valuenow={progress.roundIndex}
      >
        <span style={{ width: `${(progress.roundIndex / AXES.length) * 100}%` }} />
      </div>
      <Steps progress={progress} />
      <div className="pk-roundbar">
        <div>
          <h2 id="pk-round-title" className="pk-section-title">
            {axis.question}
          </h2>
          <p className="pk-muted">
            Round {progress.roundIndex + 1} of {AXES.length}: {axis.title.toLowerCase()}.
            {match.of > 1 ? ` Match ${match.number} of ${match.of}.` : ""}
          </p>
        </div>
        <div className="pk-actions">
          <Button variant="ghost" tone="neutral" size="sm" onClick={onUndo}>
            Back
          </Button>
          <Button variant="outline" tone="neutral" size="sm" onClick={onKeep}>
            Keep current
          </Button>
          <Button variant="outline" tone="neutral" size="sm" onClick={onFinish}>
            Show results
          </Button>
        </div>
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: two choice buttons, not form fields; a fieldset would add form semantics */}
      <div className="pk-duel" role="group" aria-label={`${axis.title}: option A or option B`}>
        <Choice
          side="a"
          label={a.label}
          detail={a.detail}
          picks={withCandidate(a.id)}
          onChoose={() => onChoose("a")}
        />
        <Choice
          side="b"
          label={b.label}
          detail={b.detail}
          picks={withCandidate(b.id)}
          onChoose={() => onChoose("b")}
        />
      </div>
      <p className="pk-muted pk-keys">
        Keys: left arrow chooses A, right arrow chooses B, S keeps the current choice, Backspace
        goes back.
      </p>
    </section>
  );
}

function ContrastTable({ picks }: { picks: Picks }) {
  const rows = useMemo(() => contrastReport(picks), [picks]);
  const failing = failures(rows);
  return (
    <section aria-labelledby="pk-contrast-title" className="pk-block">
      <div className="pk-block__head">
        <h2 id="pk-contrast-title" className="pk-section-title">
          Contrast report
        </h2>
        {failing.length === 0 ? (
          <Badge tone="success" dot>
            Every required pair passes
          </Badge>
        ) : (
          <Badge tone="danger" dot>
            {failing.length} pairs fail
          </Badge>
        )}
      </div>
      <table className="pk-table">
        <caption className="pk-muted">
          WCAG contrast ratios. Text needs 4.5:1; the focus ring and control borders need 3:1.
        </caption>
        <thead>
          <tr>
            <th scope="col">Foreground on background</th>
            <th scope="col">Needs</th>
            <th scope="col">Light</th>
            <th scope="col">Dark</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                {row.foreground} on {row.background}
                {row.kind === "advisory" ? " (placeholder text)" : ""}
              </th>
              <td>{row.required}:1</td>
              <td>{row.light.toFixed(2)}</td>
              <td>{row.dark.toFixed(2)}</td>
              <td>{row.pass ? "Pass" : row.kind === "advisory" ? "Advisory" : "Fail"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Summary({ picks }: { picks: Picks }) {
  return (
    <dl className="pk-summary">
      {AXES.map((axis) => {
        const candidate = findCandidate(axis.id, picks[axis.id]);
        return (
          <div key={axis.id} className="pk-summary__row">
            <dt>{axis.title}</dt>
            <dd>
              <strong>{candidate.label}</strong>
              <span>{candidate.detail}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

interface ResultsProps {
  picks: Picks;
  compare: PresetId | undefined;
  onCompare: (id: PresetId | undefined) => void;
  onUndo: () => void;
  onRestart: () => void;
}

function ResultsScreen({ picks, compare, onCompare, onUndo, onRestart }: ResultsProps) {
  const { chrome } = useAppliedTheme();
  const notes = labNotes(picks);
  const preset = compare ? PRESETS[compare] : undefined;
  return (
    <section aria-labelledby="pk-results-title">
      <div className="pk-roundbar">
        <div>
          <h2 id="pk-results-title" className="pk-section-title">
            Your theme
          </h2>
          <p className="pk-muted">
            Built from library tokens and options. Copy it below, or share this page's address.
          </p>
        </div>
        <div className="pk-actions">
          <Button variant="ghost" tone="neutral" size="sm" onClick={onUndo}>
            Back
          </Button>
          <Button variant="outline" tone="neutral" size="sm" onClick={onRestart}>
            Start over
          </Button>
        </div>
      </div>
      <div className="pk-results">
        <aside className="pk-results__side" aria-label="Choices">
          <Summary picks={picks} />
          <div className="pk-block">
            <Switch checked={chrome} onCheckedChange={setChrome}>
              Apply to the whole gallery
            </Switch>
          </div>
          <div className="pk-block">
            <h3 className="pk-block__title">Compare with presets</h3>
            <div className="pk-chips">
              {PRESET_IDS.map((id) => (
                <Button
                  key={id}
                  size="sm"
                  variant={compare === id ? "soft" : "outline"}
                  tone="neutral"
                  aria-pressed={compare === id}
                  onClick={() => onCompare(compare === id ? undefined : id)}
                >
                  {PRESETS[id].name}
                </Button>
              ))}
            </div>
            {preset ? <p className="pk-muted">{preset.rationale}</p> : null}
          </div>
        </aside>
        <div className="pk-results__main">
          {preset ? (
            <div className="pk-duel">
              <div className="pk-compare">
                <h3 className="pk-block__title">Yours</h3>
                <Showcase picks={picks} compact />
              </div>
              <div className="pk-compare">
                <h3 className="pk-block__title">{preset.name}</h3>
                <Showcase picks={preset.picks} compact />
              </div>
            </div>
          ) : (
            <Showcase picks={picks} />
          )}
        </div>
      </div>
      <div className="pk-exports">
        <CodeBlock code={exportTypeScript(picks)} label="theme.ts" />
        <CodeBlock code={exportCss(picks)} label="theme.css" />
      </div>
      {notes.length > 0 ? (
        <div className="pk-block">
          <h3 className="pk-block__title">Picker-only styling</h3>
          <p className="pk-muted">
            The preview applies these on top of the exported theme because the library has no token
            for them yet.
          </p>
          <ul className="pk-notes">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <ContrastTable picks={picks} />
    </section>
  );
}

function announcement(before: Progress, after: Progress, side: Side | "keep"): string {
  const match = before.match;
  if (!match) return "";
  const kept =
    side === "keep"
      ? `Kept the current ${findCandidate(match.axis, before.picks[match.axis]).label}.`
      : `Chose ${side.toUpperCase()}: ${findCandidate(match.axis, side === "a" ? match.a : match.b).label}.`;
  const next = after.match;
  if (!next) return `${kept} All rounds are done. Showing your theme.`;
  const axis = AXES.find((candidate) => candidate.id === next.axis);
  return `${kept} Round ${after.roundIndex + 1} of ${AXES.length}, ${axis?.title.toLowerCase()}: ${
    findCandidate(next.axis, next.a).label
  } or ${findCandidate(next.axis, next.b).label}.`;
}

export function ThemePickerPage({ route }: { route: string }) {
  const { state, compare } = useMemo(() => decodeRoute(route), [route]);
  const progress = useMemo(() => replay(state), [state]);
  const finished = isFinished(state);
  const { resolvedMode, setMode } = useTheme();
  const [message, setMessage] = useState("");

  useEffect(() => {
    setPicks(progress.picks);
  }, [progress.picks]);

  const fontPairings = useMemo(() => {
    if (state.base === null) {
      return [...PRESET_IDS.map((id) => PRESETS[id].picks.pairing)];
    }
    const extra: Picks[] = [];
    if (progress.match?.axis === "pairing") {
      extra.push(
        { ...progress.picks, pairing: progress.match.a },
        { ...progress.picks, pairing: progress.match.b },
      );
    }
    if (compare) extra.push(PRESETS[compare].picks);
    return pairingsFor(progress.picks, extra);
  }, [state.base, progress, compare]);
  useGoogleFonts(fontPairings.filter((id) => id in PAIRINGS));

  const go = (next: PickerState, nextCompare?: PresetId) => {
    window.location.hash = `#${encodeRoute(next, nextCompare)}`;
  };

  const onChoose = (side: Side) => {
    const next = choose(state, side);
    setMessage(announcement(progress, replay(next), side));
    go(next);
  };
  const onKeep = () => {
    const next = keepCurrent(state);
    setMessage(announcement(progress, replay(next), "keep"));
    go(next);
  };
  const onUndo = () => {
    setMessage("Went back one step.");
    go(undo(state), compare);
  };

  return (
    <div className="pk-page">
      <header className="pk-header-bar">
        <div>
          <h1>Theme picker</h1>
          <p className="pk-lead">
            Choose between two options at a time, on the library's own components, and end with a
            theme you can copy.
          </p>
        </div>
        <Switch
          checked={resolvedMode === "dark"}
          onCheckedChange={(checked) => setMode(checked ? "dark" : "light")}
        >
          Dark mode
        </Switch>
      </header>
      <div className="pk-sr" role="status" aria-live="polite">
        {message}
      </div>
      {state.base === null ? (
        <StartScreen
          onStart={(base) => {
            setMessage(`Started from ${base === BASE_ID ? "neutral" : PRESETS[base].name}.`);
            go(start(state, base));
          }}
        />
      ) : finished ? (
        <ResultsScreen
          picks={progress.picks}
          compare={compare}
          onCompare={(id) => go(state, id)}
          onUndo={onUndo}
          onRestart={() => go({ base: null, answers: [], finished: false })}
        />
      ) : (
        <RoundScreen
          progress={progress}
          onChoose={onChoose}
          onKeep={onKeep}
          onUndo={onUndo}
          onFinish={() => go(finish(state))}
        />
      )}
    </div>
  );
}
