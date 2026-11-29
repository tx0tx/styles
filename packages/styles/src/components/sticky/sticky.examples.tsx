import { Button } from "../button/button.tsx";
import { Inline } from "../inline/inline.tsx";
import { Sticky } from "./sticky.tsx";

const BARS = { background: "var(--jp-color-surface)", padding: "0.75rem" };

export function Toolbar() {
  return (
    <div>
      <Sticky style={BARS}>
        <Inline justify="between">
          <strong>Draft: Launch plan</strong>
          <Button>Publish</Button>
        </Inline>
      </Sticky>
      <p>The launch plan covers the beta, the public release and the first month of support.</p>
    </div>
  );
}

export function WithOffset() {
  return (
    <div>
      <Sticky offset="12" style={BARS}>
        Table header pinned below the site navigation
      </Sticky>
      <p>Rows scroll underneath while the header stays in view.</p>
    </div>
  );
}

export function StuckStyling() {
  return (
    <div>
      <style>{".stuck-demo[data-stuck] { box-shadow: 0 1px 0 currentColor; }"}</style>
      <Sticky className="stuck-demo" style={BARS}>
        Gains a bottom edge while pinned
      </Sticky>
      <p>Scroll the page to see the edge appear.</p>
    </div>
  );
}
