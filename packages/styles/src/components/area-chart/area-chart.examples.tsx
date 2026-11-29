import { AreaChart } from "./area-chart.tsx";

const SIGNUPS = [
  { week: "W1", organic: 420, referral: 180, paid: 260 },
  { week: "W2", organic: 455, referral: 210, paid: 240 },
  { week: "W3", organic: 490, referral: 260, paid: 310 },
  { week: "W4", organic: 530, referral: 300, paid: 290 },
  { week: "W5", organic: 575, referral: 340, paid: 330 },
  { week: "W6", organic: 610, referral: 395, paid: 350 },
];

const SIGNUP_SERIES = [
  { key: "organic", label: "Organic" },
  { key: "referral", label: "Referral" },
  { key: "paid", label: "Paid" },
];

export function StackedSignups() {
  return (
    <AreaChart
      title="Weekly signups by channel"
      description="New accounts, first six weeks of the campaign"
      summary="Signups grew from 860 to 1,355 a week; organic remains the largest channel and referral grew fastest."
      data={SIGNUPS}
      xKey="week"
      series={SIGNUP_SERIES}
      categoryLabel="Week"
      stacked
      width={560}
    />
  );
}

export function OverlappingSeries() {
  return (
    <AreaChart
      title="Organic against paid signups"
      summary="Organic signups overtook paid in week 2 and the gap has widened every week since."
      data={SIGNUPS}
      xKey="week"
      series={[
        { key: "organic", label: "Organic" },
        { key: "paid", label: "Paid", color: 3 },
      ]}
      categoryLabel="Week"
      curve="linear"
      width={560}
    />
  );
}

export function SingleSeries() {
  return (
    <AreaChart
      title="Referral signups"
      summary="Referral signups more than doubled in six weeks."
      data={SIGNUPS}
      xKey="week"
      series={[{ key: "referral", label: "Referral", color: 2 }]}
      categoryLabel="Week"
      height={200}
      width={420}
    />
  );
}
