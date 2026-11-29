import { Heatmap } from "./heatmap.tsx";

const HOURS = ["00-06", "06-12", "12-18", "18-24"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const REQUESTS = [
  [120, 840, 1260, 640],
  [110, 910, 1340, 700],
  [130, 880, 1410, 720],
  [125, 930, 1380, 690],
  [140, 860, 1190, 810],
  [210, 420, 780, 930],
  [180, 360, 640, 560],
];

export function RequestsByDayAndHour() {
  return (
    <Heatmap
      title="Requests by day and time"
      description="Thousand requests per six-hour window, week of 3 March 2025"
      summary="Traffic peaks between noon and 18:00 on weekdays, reaching 1,410 on Wednesday; weekends are quieter and shift to the evening."
      rows={DAYS}
      columns={HOURS}
      values={REQUESTS}
      showValues
      width={420}
    />
  );
}

const COHORTS = ["Jan", "Feb", "Mar", "Apr"];
const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
const RETENTION = [
  [100, 62, 48, 41, 38],
  [100, 65, 51, 44, null],
  [100, 68, 55, null, null],
  [100, 71, null, null, null],
];

export function CohortRetention() {
  return (
    <Heatmap
      title="Retention by signup cohort"
      summary="Retention has improved with each cohort: week 2 retention rose from 62% in January to 71% in April."
      rows={COHORTS}
      columns={WEEKS}
      values={RETENTION}
      valueFormatter={(value) => `${value}%`}
      showValues
      min={0}
      max={100}
      width={480}
    />
  );
}

export function WithoutLabels() {
  return (
    <Heatmap
      title="Deploys per day"
      summary="Deploys cluster on Tuesday and Thursday."
      rows={["Week 1", "Week 2", "Week 3"]}
      columns={["Mon", "Tue", "Wed", "Thu", "Fri"]}
      values={[
        [2, 6, 3, 7, 1],
        [3, 7, 2, 8, 2],
        [1, 5, 4, 6, 3],
      ]}
      width={360}
    />
  );
}
