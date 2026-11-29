import { BentoGrid, BentoItem } from "./bento-grid.tsx";

const BARS = [38, 54, 46, 72, 64, 88];

const RULE_STROKE = { stroke: "var(--jp-color-border-strong)" };

const DEPLOYS = [
  { x: 40, style: { fill: "var(--jp-color-accent)" } },
  { x: 110, style: { fill: "var(--jp-color-accent)" } },
  { x: 180, style: { fill: "var(--jp-color-danger)" } },
  { x: 250, style: { fill: "var(--jp-color-accent)" } },
];

export function ProductTour() {
  return (
    <BentoGrid>
      <BentoItem
        colSpan={2}
        rowSpan={2}
        title="Deploys that explain themselves"
        description="Every release shows what changed, who approved it and how to undo it."
        media={
          <svg viewBox="0 0 320 160" role="img" aria-label="Four deploys, one rolled back">
            <line x1="20" y1="80" x2="300" y2="80" strokeWidth="3" style={RULE_STROKE} />
            {DEPLOYS.map((deploy) => (
              <circle key={deploy.x} cx={deploy.x} cy="80" r="9" style={deploy.style} />
            ))}
          </svg>
        }
      />
      <BentoItem
        title="Spend, by the hour"
        description="Budgets that alert before you overspend."
        media={
          <svg viewBox="0 0 120 60" role="img" aria-label="Bar chart of rising spend">
            {BARS.map((height, index) => (
              <rect
                key={height}
                x={6 + index * 19}
                y={56 - height * 0.6}
                width="13"
                height={height * 0.6}
                rx="3"
                style={{ fill: "var(--jp-color-accent)" }}
              />
            ))}
          </svg>
        }
      />
      <BentoItem
        tone="accent"
        title="31 regions"
        description="Served from wherever your visitors are."
      />
      <BentoItem
        colSpan={2}
        tone="subtle"
        title="Logs you can actually search"
        description="Structured, kept for ninety days and linked to the deploy that wrote them."
      />
    </BentoGrid>
  );
}

export function ThreeColumns() {
  return (
    <BentoGrid columns={3}>
      <BentoItem
        colSpan={2}
        title="Preview every pull request"
        description="A live URL in thirty seconds, with comments pinned to the page."
      />
      <BentoItem
        tone="subtle"
        title="One-click rollback"
        description="Shift traffic back gradually."
      />
      <BentoItem title="Environment parity" description="Staging matches production." />
      <BentoItem
        colSpan={2}
        tone="accent"
        title="Built for teams"
        description="Roles, approvals and audit logs from the first seat."
      />
    </BentoGrid>
  );
}
