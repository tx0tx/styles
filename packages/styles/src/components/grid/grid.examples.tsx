import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/card.tsx";
import { Grid } from "./grid.tsx";

const METRICS = [
  { label: "Active users", value: "12,480" },
  { label: "Conversion", value: "3.2%" },
  { label: "Revenue", value: "$48,200" },
  { label: "Churn", value: "1.1%" },
];

export function Columns() {
  return (
    <Grid columns={2}>
      {METRICS.map((metric) => (
        <Card key={metric.label}>
          <CardHeader>
            <CardDescription>{metric.label}</CardDescription>
            <CardTitle>{metric.value}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </Grid>
  );
}

export function AutoFit() {
  return (
    <Grid minItemWidth="12rem" gap="6">
      {METRICS.map((metric) => (
        <Card key={metric.label} variant="filled">
          <CardContent>
            <strong>{metric.value}</strong> {metric.label.toLowerCase()}
          </CardContent>
        </Card>
      ))}
    </Grid>
  );
}

export function TwelveColumns() {
  return (
    <Grid columns={12} gap="2">
      {Array.from({ length: 12 }, (_, index) => (
        <span key={index}>{index + 1}</span>
      ))}
    </Grid>
  );
}
