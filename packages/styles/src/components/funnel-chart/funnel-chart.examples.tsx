import { FunnelChart } from "./funnel-chart.tsx";

const CHECKOUT = [
  { name: "Visited pricing", value: 12400 },
  { name: "Started trial", value: 4960 },
  { name: "Added payment", value: 2170 },
  { name: "Subscribed", value: 1240 },
];

export function CheckoutConversion() {
  return (
    <FunnelChart
      title="Trial to subscription funnel"
      description="Visitors reaching each stage, March 2025"
      summary="Of 12,400 pricing visitors, 10% subscribed; the largest drop is between visiting pricing and starting a trial."
      data={CHECKOUT}
      categoryLabel="Stage"
      width={560}
    />
  );
}

export function Onboarding() {
  return (
    <FunnelChart
      title="Onboarding completion"
      summary="46% of new accounts finish onboarding; the largest drop is between creating a project and inviting a teammate."
      data={[
        { name: "Created account", value: 3200 },
        { name: "Verified email", value: 2880 },
        { name: "Created project", value: 2410 },
        { name: "Invited teammate", value: 1650 },
        { name: "Completed", value: 1480 },
      ]}
      categoryLabel="Step"
      width={520}
      height={300}
    />
  );
}

export function ThreeStages() {
  return (
    <FunnelChart
      title="Support pipeline"
      summary="A third of tickets are escalated and about one in ten reaches engineering."
      data={[
        { name: "Tickets opened", value: 900 },
        { name: "Escalated", value: 300 },
        { name: "Engineering", value: 90 },
      ]}
      categoryLabel="Stage"
      width={420}
      height={220}
    />
  );
}
