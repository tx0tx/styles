import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  Grid,
  PageHeader,
  Progress,
  Stack,
  Text,
} from "@jplimack/styles";

const STATS = [
  { label: "Monthly revenue", value: "$48,210", change: "+12%", tone: "success" },
  { label: "Active customers", value: "1,284", change: "+3%", tone: "success" },
  { label: "Failed payments", value: "17", change: "+5", tone: "danger" },
] as const;

export function DashboardHeader() {
  return (
    <Stack gap="6">
      <PageHeader
        title="Overview"
        // Leave level at its default (1) on a real page. 3 keeps this docs page to one h1.
        level={3}
        description="Revenue and customer activity for the last 30 days."
        actions={
          <>
            <Button variant="outline">Export CSV</Button>
            <Button>New invoice</Button>
          </>
        }
      />
      <Grid minItemWidth="13rem" gap="4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack gap="2" align="start">
                <Text as="strong" size="xl" weight="semibold">
                  {stat.value}
                </Text>
                <Badge tone={stat.tone} variant="soft">
                  {stat.change} vs last month
                </Badge>
              </Stack>
            </CardContent>
          </Card>
        ))}
        <Card>
          <CardHeader>
            <CardDescription>Plan usage</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={72} label="Seats used" showValue />
          </CardContent>
        </Card>
      </Grid>
    </Stack>
  );
}
