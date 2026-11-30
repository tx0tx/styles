import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Avatar } from "../components/avatar/avatar.tsx";
import { Badge } from "../components/badge/badge.tsx";
import { Button } from "../components/button/button.tsx";
import { Container } from "../components/container/container.tsx";
import { DataTable } from "../components/data-table/data-table.tsx";
import { EmptyState } from "../components/empty-state/empty-state.tsx";
import { Field, FieldLabel } from "../components/field/field.tsx";
import { Inline } from "../components/inline/inline.tsx";
import { PageHeader } from "../components/page-header/page-header.tsx";
import { SearchInput } from "../components/search-input/search-input.tsx";
import { Select } from "../components/select/select.tsx";
import { Stack } from "../components/stack/stack.tsx";

const PROJECTS = [
  { id: "atlas", name: "Atlas", owner: "Ada Lovelace", status: "Active", updated: "2026-11-27" },
  { id: "beacon", name: "Beacon", owner: "Grace Hopper", status: "Paused", updated: "2026-11-20" },
  { id: "cobalt", name: "Cobalt", owner: "Alan Turing", status: "Active", updated: "2026-11-26" },
  {
    id: "delta",
    name: "Delta",
    owner: "Katherine Johnson",
    status: "Archived",
    updated: "2026-09-14",
  },
  { id: "ember", name: "Ember", owner: "Ada Lovelace", status: "Active", updated: "2026-11-25" },
  {
    id: "fjord",
    name: "Fjord",
    owner: "Margaret Hamilton",
    status: "Paused",
    updated: "2026-11-02",
  },
  {
    id: "granite",
    name: "Granite",
    owner: "Alan Turing",
    status: "Archived",
    updated: "2026-08-30",
  },
  { id: "harbor", name: "Harbor", owner: "Grace Hopper", status: "Active", updated: "2026-11-28" },
  {
    id: "iris",
    name: "Iris",
    owner: "Katherine Johnson",
    status: "Active",
    updated: "2026-11-18",
  },
  {
    id: "juniper",
    name: "Juniper",
    owner: "Margaret Hamilton",
    status: "Paused",
    updated: "2026-10-21",
  },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Paused", label: "Paused" },
  { value: "Archived", label: "Archived" },
];

export function ResourceListPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const needle = query.trim().toLowerCase();
  const rows = PROJECTS.filter(
    (project) =>
      (status === "all" || project.status === status) &&
      (project.name.toLowerCase().includes(needle) || project.owner.toLowerCase().includes(needle)),
  );
  const reset = () => {
    setQuery("");
    setStatus("all");
  };

  return (
    <Container size="lg">
      <Stack gap="6">
        <PageHeader
          title="Projects"
          description="Everything your team is working on."
          actions={<Button startIcon={<PlusIcon size="1em" aria-hidden />}>New project</Button>}
        />
        <Inline gap="3" align="end">
          <SearchInput
            aria-label="Search projects"
            value={query}
            onValueChange={setQuery}
            onClear={() => setQuery("")}
          />
          <Field>
            {(control) => (
              <>
                <FieldLabel>Status</FieldLabel>
                <Select
                  {...control}
                  items={STATUS_OPTIONS}
                  value={status}
                  onValueChange={(value) => setStatus(value ?? "all")}
                />
              </>
            )}
          </Field>
        </Inline>
        <DataTable
          caption="Projects"
          data={rows}
          getRowId={(row) => row.id}
          defaultPagination={{ pageIndex: 0, pageSize: 5 }}
          empty={
            <EmptyState
              headingLevel={2}
              title="No projects match"
              description="Try a different name or status."
              action={
                <Button variant="outline" onClick={reset}>
                  Reset filters
                </Button>
              }
            />
          }
          columns={[
            { id: "name", header: "Name", accessor: "name" },
            {
              id: "owner",
              header: "Owner",
              accessor: "owner",
              cell: ({ row }) => (
                <Inline gap="2">
                  <Avatar name={row.owner} size="sm" aria-hidden />
                  <span>{row.owner}</span>
                </Inline>
              ),
            },
            {
              id: "status",
              header: "Status",
              accessor: "status",
              cell: ({ row }) => (
                <Badge
                  tone={
                    row.status === "Active"
                      ? "success"
                      : row.status === "Paused"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {row.status}
                </Badge>
              ),
            },
            { id: "updated", header: "Updated", accessor: "updated" },
          ]}
        />
      </Stack>
    </Container>
  );
}
