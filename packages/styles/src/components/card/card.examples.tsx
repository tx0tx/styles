import { Badge } from "../badge/badge.tsx";
import { Button } from "../button/button.tsx";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card.tsx";

export function Basic() {
  return (
    <Card style={{ maxWidth: "24rem" }}>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Shared workspaces and priority support.</CardDescription>
      </CardHeader>
      <CardContent>Up to 25 members, unlimited projects and 90 days of history.</CardContent>
      <CardFooter>
        <Button>Upgrade</Button>
        <Button variant="ghost">Compare plans</Button>
      </CardFooter>
    </Card>
  );
}

export function Variants() {
  return (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
      }}
    >
      <Card variant="outline">
        <CardContent>Outline</CardContent>
      </Card>
      <Card variant="elevated">
        <CardContent>Elevated</CardContent>
      </Card>
      <Card variant="filled">
        <CardContent>Filled</CardContent>
      </Card>
    </div>
  );
}

export function Interactive() {
  return (
    <Card interactive style={{ maxWidth: "24rem" }}>
      <CardHeader>
        <CardTitle>
          <a href="#q3-report" style={{ color: "inherit", textDecoration: "none" }}>
            Q3 revenue report
          </a>
        </CardTitle>
        <CardDescription>Updated two hours ago</CardDescription>
      </CardHeader>
      <CardContent>
        <Badge tone="success">On track</Badge>
      </CardContent>
    </Card>
  );
}
