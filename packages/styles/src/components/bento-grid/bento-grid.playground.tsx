import { BentoGrid, type BentoGridProps, BentoItem } from "./bento-grid.tsx";

export function Playground(props: BentoGridProps) {
  return (
    <BentoGrid {...props}>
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
