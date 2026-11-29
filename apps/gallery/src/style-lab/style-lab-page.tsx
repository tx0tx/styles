import { Switch, useTheme } from "@jplimack/styles";
import { useEffect } from "react";
import { href } from "../router.ts";
import { DIRECTIONS, type DirectionId, FONTS_HREF, findDirection } from "./directions.ts";
import { Showcase } from "./showcase.tsx";
import { setChrome, setDirection, useStyleState } from "./style-state.ts";
import "./forge.css";
import "./aurora.css";
import "./machined.css";
import "./brutal.css";
import "./style-lab.css";

const FONTS_LINK_ID = "style-lab-fonts";

/** The preview loads its faces from Google Fonts; a chosen direction would ship them as packages. */
function useDirectionFonts(): void {
  useEffect(() => {
    if (document.getElementById(FONTS_LINK_ID)) return;
    const link = document.createElement("link");
    link.id = FONTS_LINK_ID;
    link.rel = "stylesheet";
    link.href = FONTS_HREF;
    document.head.append(link);
  }, []);
}

interface ParsedRoute {
  direction: DirectionId | "compare";
  mode: "light" | "dark" | undefined;
}

/** `/style-lab`, `/style-lab/forge`, `/style-lab/compare/dark` and so on. */
function parseRoute(route: string): ParsedRoute {
  const [, , first, second] = route.split("/");
  const direction = first === "compare" ? "compare" : (findDirection(first)?.id ?? "forge");
  const mode = second === "light" || second === "dark" ? second : undefined;
  return { direction, mode };
}

function Tile({ id, selected }: { id: DirectionId; selected: boolean }) {
  const direction = findDirection(id);
  if (!direction) return null;
  return (
    <a
      className={`sl-tile ${direction.className} sl-paint`}
      href={href(`/style-lab/${id}`)}
      aria-current={selected ? "page" : undefined}
    >
      <span className="sl-tile__name">{direction.name}</span>
      <span className="sl-tile__tagline">{direction.tagline}</span>
      <span className="sl-tile__swatches" aria-hidden="true">
        <i style={{ background: "var(--jp-color-accent)" }} />
        <i style={{ background: "var(--jp-color-accent-subtle)" }} />
        <i style={{ background: "var(--jp-color-surface-raised)" }} />
        <i style={{ background: "var(--jp-color-fg)" }} />
      </span>
    </a>
  );
}

function Compare() {
  return (
    <div className="sl-compare">
      {DIRECTIONS.map((direction) => (
        <section key={direction.id} className="sl-compare__cell" aria-label={direction.name}>
          <h2 className="sl-compare__name">{direction.name}</h2>
          <div className="sl-compare__frame">
            <Showcase direction={direction} compact />
          </div>
        </section>
      ))}
    </div>
  );
}

export function StyleLabPage({ route }: { route: string }) {
  useDirectionFonts();
  const { direction: selected, mode } = parseRoute(route);
  const { chrome } = useStyleState();
  const { resolvedMode, setMode } = useTheme();

  useEffect(() => {
    if (selected !== "compare") setDirection(selected);
  }, [selected]);

  useEffect(() => {
    if (mode) setMode(mode);
  }, [mode, setMode]);

  const active = selected === "compare" ? undefined : findDirection(selected);

  return (
    <div className="sl-page">
      <header className="sl-header">
        <h1>Style lab</h1>
        <p className="sl-lead">
          Four directions for the library, applied to the real components. Pick one, flip light and
          dark, open the dialog and drawer, then compare all four.
        </p>
      </header>
      <nav className="sl-switcher" aria-label="Direction">
        {DIRECTIONS.map((direction) => (
          <Tile key={direction.id} id={direction.id} selected={selected === direction.id} />
        ))}
      </nav>
      <div className="sl-controls">
        <Switch
          checked={resolvedMode === "dark"}
          onCheckedChange={(checked) => setMode(checked ? "dark" : "light")}
        >
          Dark mode
        </Switch>
        <Switch
          checked={chrome && selected !== "compare"}
          disabled={selected === "compare"}
          onCheckedChange={setChrome}
        >
          Apply to the whole gallery
        </Switch>
        <a
          className="sl-compare-link"
          href={href(selected === "compare" ? "/style-lab/forge" : "/style-lab/compare")}
          aria-current={selected === "compare" ? "page" : undefined}
        >
          {selected === "compare" ? "Back to one direction" : "Compare all four"}
        </a>
      </div>
      {active ? <Showcase direction={active} /> : <Compare />}
    </div>
  );
}
