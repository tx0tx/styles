import { BrandSection, Button } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { withCustomProperties } from "@styles-src/internal/layout-style.ts";
import { SCALARS } from "@styles-src/tokens/definitions.ts";
import { type CSSProperties, useState } from "react";
import { PageHeader } from "../../ui.tsx";

const DURATIONS = Object.entries(SCALARS).filter(([name]) => name.startsWith("duration-"));
const EASINGS = Object.entries(SCALARS).filter(([name]) => name.startsWith("ease-"));

function TokenTable({
  rows,
  dotStyle,
}: {
  rows: typeof DURATIONS;
  dotStyle: (name: string) => CSSProperties;
}) {
  return (
    <div className="g-table-wrap">
      <table className="g-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">Use</th>
            <th scope="col">Demo</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, token]) => (
            <tr key={name}>
              <th scope="row">
                <code>--jp-{name}</code>
              </th>
              <td>
                <code>{token.value}</code>
              </td>
              <td>{token.description}</td>
              <td>
                <div className="g-motion-track">
                  <span className="g-motion-dot" style={dotStyle(name)} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const durationDot = (name: string) =>
  withCustomProperties(
    { "--g-motion-duration": `var(--jp-${name})`, "--g-motion-ease": "var(--jp-ease-in-out)" },
    undefined,
  );
const easingDot = (name: string) =>
  withCustomProperties(
    { "--g-motion-duration": "var(--jp-duration-slow)", "--g-motion-ease": `var(--jp-${name})` },
    undefined,
  );

export function BrandMotionPage({ brand }: { brand: Brand }) {
  const [played, setPlayed] = useState(false);
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Motion"
        lead="Short, purposeful and always optional."
      />
      <BrandSection id="motion-rules" title="Rules">
        <ul className="g-list">
          {brand.motion.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </BrandSection>
      <div className="g-motion-demo" data-played={played ? "" : undefined}>
        <BrandSection
          id="motion-durations"
          title="Durations"
          description="Values are the library defaults; the demos read the live tokens, so a theme's overrides play here."
        >
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            onClick={() => setPlayed((value) => !value)}
          >
            {played ? "Reset" : "Play"}
          </Button>
          <TokenTable rows={DURATIONS} dotStyle={durationDot} />
        </BrandSection>
        <BrandSection id="motion-easing" title="Easing">
          <TokenTable rows={EASINGS} dotStyle={easingDot} />
        </BrandSection>
      </div>
      <BrandSection id="motion-reduced" title="Reduced motion">
        <p>
          When someone asks for reduced motion, the library cuts every transition and animation of
          its components to 1 ms and plays infinite animations once. Apps do the same for their own
          motion. Design so that nothing depends on seeing the movement.
        </p>
      </BrandSection>
    </article>
  );
}
