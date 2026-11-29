import { useState } from "react";
import { Badge } from "../badge/badge.tsx";
import { Select } from "../select/select.tsx";
import { DataTable, type DataTableColumn, type DataTableColumnFilter } from "./data-table.tsx";

const invoices = [
  {
    id: "INV-2041",
    customer: "Northwind Traders",
    status: "Paid",
    due: "2026-11-04",
    amount: 4200,
  },
  {
    id: "INV-2042",
    customer: "Globex Logistics",
    status: "Pending",
    due: "2026-12-05",
    amount: 1185.5,
  },
  {
    id: "INV-2043",
    customer: "Initech Software",
    status: "Overdue",
    due: "2026-10-28",
    amount: 9750,
  },
  { id: "INV-2044", customer: "Hooli Cloud", status: "Paid", due: "2026-11-11", amount: 15320.75 },
  {
    id: "INV-2045",
    customer: "Umbrella Health",
    status: "Pending",
    due: "2026-12-12",
    amount: 640,
  },
  {
    id: "INV-2046",
    customer: "Stark Fabrication",
    status: "Paid",
    due: "2026-11-18",
    amount: 2875.2,
  },
  { id: "INV-2047", customer: "Wayne Freight", status: "Overdue", due: "2026-11-01", amount: 5310 },
  { id: "INV-2048", customer: "Acme Supply", status: "Pending", due: "2026-12-19", amount: 980.4 },
  { id: "INV-2049", customer: "Soylent Foods", status: "Paid", due: "2026-11-25", amount: 7420 },
  {
    id: "INV-2050",
    customer: "Cyberdyne Labs",
    status: "Pending",
    due: "2026-12-26",
    amount: 3300,
  },
  { id: "INV-2051", customer: "Tyrell Robotics", status: "Paid", due: "2026-11-29", amount: 12080 },
  {
    id: "INV-2052",
    customer: "Oscorp Research",
    status: "Overdue",
    due: "2026-10-30",
    amount: 2210.9,
  },
];
type Invoice = (typeof invoices)[number];

const invoiceColumns: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice", accessor: "id", sortable: true },
  { id: "customer", header: "Customer", accessor: "customer", sortable: true },
  {
    id: "status",
    header: "Status",
    accessor: "status",
    sortable: true,
    cell: ({ value }) => (
      <Badge tone={value === "Paid" ? "success" : value === "Overdue" ? "danger" : "warning"}>
        {String(value)}
      </Badge>
    ),
  },
  { id: "due", header: "Due", accessor: "due", sortable: true },
  {
    id: "amount",
    header: "Amount",
    accessor: "amount",
    sortable: true,
    align: "end",
    cell: ({ value }) => `$${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
  },
];

const teamMembers = [
  {
    id: "u1",
    name: "Priya Raman",
    role: "Staff engineer",
    team: "Platform",
    location: "Bengaluru",
  },
  {
    id: "u2",
    name: "Tomas Lindqvist",
    role: "Design lead",
    team: "Design",
    location: "Gothenburg",
  },
  {
    id: "u3",
    name: "Amara Okafor",
    role: "Engineering manager",
    team: "Platform",
    location: "Lagos",
  },
  { id: "u4", name: "Jordan Ellis", role: "Support engineer", team: "Support", location: "Denver" },
  { id: "u5", name: "Mei Tanaka", role: "Product designer", team: "Design", location: "Osaka" },
  {
    id: "u6",
    name: "Lucas Moreau",
    role: "Site reliability engineer",
    team: "Platform",
    location: "Lyon",
  },
  { id: "u7", name: "Sofia Reyes", role: "Support lead", team: "Support", location: "Mexico City" },
];
type TeamMember = (typeof teamMembers)[number];

const teamColumns: DataTableColumn<TeamMember>[] = [
  { id: "name", header: "Name", accessor: "name", sortable: true },
  { id: "role", header: "Role", accessor: "role", sortable: true },
  {
    id: "team",
    header: "Team",
    accessor: "team",
    sortable: true,
    filterFn: (row, filterValue) => row.team === filterValue,
  },
  { id: "location", header: "Location", accessor: "location" },
];

const teamFilterItems = [
  { value: "all", label: "All teams" },
  { value: "Platform", label: "Platform" },
  { value: "Design", label: "Design" },
  { value: "Support", label: "Support" },
];

const deployments = Array.from({ length: 2000 }, (_, index) => ({
  id: `deploy-${index + 1}`,
  service: ["web", "api", "worker", "billing"][index % 4] ?? "web",
  environment: ["production", "staging", "preview"][index % 3] ?? "preview",
  commit: (0x1a2b3c + index * 7919).toString(16).slice(0, 7),
  seconds: 40 + ((index * 37) % 260),
}));
type Deployment = (typeof deployments)[number];

const deploymentColumns: DataTableColumn<Deployment>[] = [
  { id: "service", header: "Service", accessor: "service", sortable: true },
  { id: "environment", header: "Environment", accessor: "environment", sortable: true },
  { id: "commit", header: "Commit", accessor: "commit" },
  {
    id: "seconds",
    header: "Duration",
    accessor: "seconds",
    sortable: true,
    align: "end",
    cell: ({ value }) => `${Math.floor(Number(value) / 60)}m ${Number(value) % 60}s`,
  },
];

export function InvoicesWithSearchAndSelection() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div>
      <DataTable
        caption="Invoices"
        columns={invoiceColumns}
        data={invoices}
        getRowId={(invoice) => invoice.id}
        searchable
        selectable
        hoverable
        defaultSorting={[{ id: "due", desc: false }]}
        defaultPagination={{ pageIndex: 0, pageSize: 5 }}
        onSelectionChange={setSelected}
      />
      <p aria-live="polite">{selected.length} selected</p>
    </div>
  );
}

export function TeamMembersWithColumnFilter() {
  const [filters, setFilters] = useState<DataTableColumnFilter[]>([]);
  return (
    <DataTable
      aria-label="Team members"
      columns={teamColumns}
      data={teamMembers}
      getRowId={(member) => member.id}
      searchable
      density="compact"
      striped
      columnFilters={filters}
      onColumnFiltersChange={setFilters}
      toolbar={
        <Select
          size="md"
          aria-label="Filter by team"
          items={teamFilterItems}
          value={String(filters[0]?.value ?? "all")}
          onValueChange={(team) =>
            setFilters(team && team !== "all" ? [{ id: "team", value: team }] : [])
          }
        />
      }
    />
  );
}

export function DeploymentsVirtualized() {
  return (
    <DataTable
      aria-label="Deployment history"
      columns={deploymentColumns}
      data={deployments}
      getRowId={(deployment) => deployment.id}
      virtualize
      rowHeight={44}
      maxHeight={320}
      hoverable
    />
  );
}

export function LoadingDeployments() {
  return (
    <DataTable
      aria-label="Deployment history"
      columns={deploymentColumns}
      data={[]}
      loading
      loadingRows={4}
    />
  );
}

export function EmptyInvoices() {
  return (
    <DataTable
      aria-label="Invoices"
      columns={invoiceColumns}
      data={[]}
      labels={{
        emptyTitle: "No invoices yet",
        search: "Search invoices",
      }}
      empty={<p>Invoices you send will appear here.</p>}
    />
  );
}
