import { RadarChart } from "./radar-chart.tsx";

const SKILLS = [
  { skill: "Reliability", current: 82, target: 90 },
  { skill: "Performance", current: 74, target: 85 },
  { skill: "Security", current: 91, target: 90 },
  { skill: "Accessibility", current: 68, target: 85 },
  { skill: "Observability", current: 77, target: 80 },
  { skill: "Documentation", current: 59, target: 75 },
];

export function PlatformScorecard() {
  return (
    <RadarChart
      title="Platform scorecard"
      description="Score out of 100 per quality dimension"
      summary="Security meets its target; documentation and accessibility are furthest below theirs."
      data={SKILLS}
      axisKey="skill"
      series={[
        { key: "current", label: "Current" },
        { key: "target", label: "Target" },
      ]}
      categoryLabel="Dimension"
      width={480}
    />
  );
}

export function SingleProfile() {
  return (
    <RadarChart
      title="Current scores"
      summary="Security scores highest at 91; documentation lowest at 59."
      data={SKILLS}
      axisKey="skill"
      series={[{ key: "current", label: "Current" }]}
      categoryLabel="Dimension"
      width={420}
      height={280}
    />
  );
}

export function FourAxes() {
  return (
    <RadarChart
      title="Team health"
      summary="Delivery and quality are strong; morale trails."
      data={[
        { area: "Delivery", team: 88 },
        { area: "Quality", team: 84 },
        { area: "Morale", team: 61 },
        { area: "Learning", team: 72 },
      ]}
      axisKey="area"
      series={[{ key: "team", label: "Team", color: 2 }]}
      categoryLabel="Area"
      width={380}
      height={260}
    />
  );
}
