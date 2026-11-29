import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/card.tsx";
import { Stack } from "../stack/stack.tsx";
import { Split, SplitAside, SplitMain } from "./split.tsx";

export function Basic() {
  return (
    <Split>
      <SplitMain>
        <h2>Quarterly report</h2>
        <p>Revenue grew 12% on the previous quarter, driven by team plan upgrades.</p>
      </SplitMain>
      <SplitAside>
        <Card variant="filled">
          <CardHeader>
            <CardTitle level={3}>Summary</CardTitle>
            <CardDescription>Key figures</CardDescription>
          </CardHeader>
          <CardContent>12 new accounts, 3 churned.</CardContent>
        </Card>
      </SplitAside>
    </Split>
  );
}

export function AsideFirst() {
  return (
    <Split ratio="1:2" asidePosition="start">
      <SplitMain>
        <h2>Order #4821</h2>
        <p>Shipped on 14 March with express delivery.</p>
      </SplitMain>
      <SplitAside>
        <Stack gap="1">
          <strong>Filters</strong>
          <span>Status: shipped</span>
          <span>Carrier: express</span>
        </Stack>
      </SplitAside>
    </Split>
  );
}

export function EqualAndEarlyCollapse() {
  return (
    <Split ratio="1:1" collapseBelow="lg" gap="8">
      <SplitMain>Before: manual export, three clicks per report.</SplitMain>
      <SplitAside>After: scheduled export delivered every Monday.</SplitAside>
    </Split>
  );
}
