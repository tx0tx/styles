import { Badge } from "../badge/badge.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table.tsx";

export function Invoices() {
  return (
    <Table hoverable>
      <TableCaption>Invoices issued in November</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead numeric>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableHead scope="row">INV-2041</TableHead>
          <TableCell>Northwind Traders</TableCell>
          <TableCell>
            <Badge tone="success">Paid</Badge>
          </TableCell>
          <TableCell numeric>$4,200.00</TableCell>
        </TableRow>
        <TableRow>
          <TableHead scope="row">INV-2042</TableHead>
          <TableCell>Globex Logistics</TableCell>
          <TableCell>
            <Badge tone="warning">Due in 5 days</Badge>
          </TableCell>
          <TableCell numeric>$1,185.50</TableCell>
        </TableRow>
        <TableRow>
          <TableHead scope="row">INV-2043</TableHead>
          <TableCell>Initech Software</TableCell>
          <TableCell>
            <Badge tone="danger">Overdue</Badge>
          </TableCell>
          <TableCell numeric>$9,750.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export function TeamMembersCompact() {
  return (
    <Table density="compact" striped bordered aria-label="Team members">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Location</TableHead>
          <TableHead align="center">Timezone</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Priya Raman</TableCell>
          <TableCell>Staff engineer</TableCell>
          <TableCell>Bengaluru</TableCell>
          <TableCell align="center">UTC+5:30</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Tomas Lindqvist</TableCell>
          <TableCell>Design lead</TableCell>
          <TableCell>Gothenburg</TableCell>
          <TableCell align="center">UTC+1</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Amara Okafor</TableCell>
          <TableCell>Engineering manager</TableCell>
          <TableCell>Lagos</TableCell>
          <TableCell align="center">UTC+1</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Jordan Ellis</TableCell>
          <TableCell>Support engineer</TableCell>
          <TableCell>Denver</TableCell>
          <TableCell align="center">UTC-7</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export function SubscriptionTotals() {
  return (
    <Table density="relaxed" aria-label="Workspace usage this quarter">
      <TableHeader>
        <TableRow>
          <TableHead>Line item</TableHead>
          <TableHead numeric>Seats</TableHead>
          <TableHead numeric>Unit price</TableHead>
          <TableHead numeric>Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableHead scope="row">Team plan</TableHead>
          <TableCell numeric>18</TableCell>
          <TableCell numeric>$24.00</TableCell>
          <TableCell numeric>$432.00</TableCell>
        </TableRow>
        <TableRow>
          <TableHead scope="row">Viewer seats</TableHead>
          <TableCell numeric>40</TableCell>
          <TableCell numeric>$6.00</TableCell>
          <TableCell numeric>$240.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead scope="row" colSpan={3}>
            Quarter total
          </TableHead>
          <TableCell numeric>$672.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

export function StickyHeaderDeployments() {
  const deployments = [
    ["web-2026.11.28.3", "production", "Succeeded", "2m 14s"],
    ["web-2026.11.28.2", "staging", "Succeeded", "1m 58s"],
    ["api-2026.11.28.1", "production", "Failed", "3m 41s"],
    ["api-2026.11.27.4", "staging", "Succeeded", "2m 05s"],
    ["worker-2026.11.27.2", "production", "Succeeded", "4m 22s"],
    ["web-2026.11.27.1", "preview", "Cancelled", "0m 37s"],
    ["api-2026.11.26.3", "production", "Succeeded", "3m 02s"],
    ["worker-2026.11.26.1", "staging", "Succeeded", "4m 10s"],
  ] as const;
  return (
    <Table
      stickyHeader
      hoverable
      scrollLabel="Recent deployments"
      wrapperProps={{ style: { maxBlockSize: "14rem" } }}
    >
      <TableHeader>
        <TableRow>
          <TableHead>Build</TableHead>
          <TableHead>Environment</TableHead>
          <TableHead>Result</TableHead>
          <TableHead numeric>Duration</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deployments.map(([build, environment, result, duration]) => (
          <TableRow key={build}>
            <TableHead scope="row">{build}</TableHead>
            <TableCell>{environment}</TableCell>
            <TableCell>{result}</TableCell>
            <TableCell numeric>{duration}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
