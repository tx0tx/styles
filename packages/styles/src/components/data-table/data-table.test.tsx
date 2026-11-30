import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableColumn, type DataTableSort } from "./data-table.tsx";

interface Member {
  id: string;
  name: string;
  team: string;
  age: number;
}

const members: Member[] = [
  { id: "m1", name: "Priya Raman", team: "Platform", age: 34 },
  { id: "m2", name: "Tomas Lindqvist", team: "Design", age: 41 },
  { id: "m3", name: "Amara Okafor", team: "Platform", age: 38 },
  { id: "m4", name: "Jordan Ellis", team: "Support", age: 29 },
  { id: "m5", name: "Mei Tanaka", team: "Design", age: 31 },
  { id: "m6", name: "Lucas Moreau", team: "Platform", age: 45 },
  { id: "m7", name: "Sofia Reyes", team: "Support", age: 36 },
];

const columns: DataTableColumn<Member>[] = [
  { id: "name", header: "Name", accessor: "name", sortable: true },
  {
    id: "team",
    header: "Team",
    accessor: "team",
    sortable: true,
    filterFn: (row, filterValue) => row.team === filterValue,
  },
  { id: "age", header: "Age", accessor: "age", sortable: true, align: "end" },
];

const getRowId = (member: Member) => member.id;

/** Names in the first column, in display order. */
function names(): string[] {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0]?.textContent ?? "");
}

function header(name: string) {
  return screen.getByRole("columnheader", { name });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("DataTable sorting", () => {
  it("cycles ascending, descending and unsorted and reflects it in aria-sort", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} />);
    expect(header("Name")).toHaveAttribute("aria-sort", "none");
    const button = within(header("Name")).getByRole("button");

    await userEvent.click(button);
    expect(header("Name")).toHaveAttribute("aria-sort", "ascending");
    expect(names()[0]).toBe("Amara Okafor");

    await userEvent.click(button);
    expect(header("Name")).toHaveAttribute("aria-sort", "descending");
    expect(names()[0]).toBe("Tomas Lindqvist");

    await userEvent.click(button);
    expect(header("Name")).toHaveAttribute("aria-sort", "none");
    expect(names()[0]).toBe("Priya Raman");
  });

  it("sorts numbers numerically, smallest first", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} />);
    await userEvent.click(within(header("Age")).getByRole("button"));
    expect(names().slice(0, 2)).toEqual(["Jordan Ellis", "Mei Tanaka"]);
  });

  it("adds a secondary sort on Shift-click", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} />);
    // Modifier state lives on a user-event instance, so one instance must press and click.
    const user = userEvent.setup();
    await user.click(within(header("Team")).getByRole("button"));
    await user.keyboard("{Shift>}");
    await user.click(within(header("Age")).getByRole("button"));
    await user.keyboard("{/Shift}");

    expect(header("Team")).toHaveAttribute("aria-sort", "ascending");
    expect(header("Age")).toHaveAttribute("aria-sort", "ascending");
    expect(names().slice(0, 2)).toEqual(["Mei Tanaka", "Tomas Lindqvist"]);
  });

  it("replaces the sort on a plain click of another header", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} />);
    await userEvent.click(within(header("Team")).getByRole("button"));
    await userEvent.click(within(header("Age")).getByRole("button"));
    expect(header("Team")).toHaveAttribute("aria-sort", "none");
  });

  it("follows the sorting prop and reports requests without changing order itself", async () => {
    const onSortingChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        sorting={[{ id: "name", desc: false }]}
        onSortingChange={onSortingChange}
      />,
    );
    expect(names()[0]).toBe("Amara Okafor");

    await userEvent.click(within(header("Name")).getByRole("button"));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: true }]);
    expect(header("Name")).toHaveAttribute("aria-sort", "ascending");

    const next: DataTableSort[] = [{ id: "age", desc: true }];
    rerender(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        sorting={next}
        onSortingChange={onSortingChange}
      />,
    );
    expect(header("Age")).toHaveAttribute("aria-sort", "descending");
    expect(names()[0]).toBe("Lucas Moreau");
  });

  it("does not render a sort button for a column that is not sortable", () => {
    render(
      <DataTable
        columns={[{ id: "name", header: "Name", accessor: "name" }]}
        data={members}
        getRowId={getRowId}
      />,
    );
    expect(within(header("Name")).queryByRole("button")).toBeNull();
    expect(header("Name")).not.toHaveAttribute("aria-sort");
  });
});

describe("DataTable filtering", () => {
  it("narrows rows to those matching the search text in any column", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} searchable />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Search table" }), "design");
    expect(names().sort()).toEqual(["Mei Tanaka", "Tomas Lindqvist"]);
  });

  it("reports the typed text through onFilterChange", async () => {
    const onFilterChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        searchable
        onFilterChange={onFilterChange}
      />,
    );
    await userEvent.type(screen.getByRole("searchbox"), "ab");
    expect(onFilterChange).toHaveBeenLastCalledWith("ab");
  });

  it("applies a controlled column filter with the column's filterFn", () => {
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        columnFilters={[{ id: "team", value: "Support" }]}
      />,
    );
    expect(names().sort()).toEqual(["Jordan Ellis", "Sofia Reyes"]);
  });

  it("shows a no-results message, not the empty state, when filters match nothing", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} searchable />);
    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByRole("heading", { name: "No matching results" })).toBeInTheDocument();
  });
});

describe("DataTable paging", () => {
  const paged = { pageIndex: 0, pageSize: 3 };

  it("starts on the first page and shows the page status", () => {
    render(
      <DataTable columns={columns} data={members} getRowId={getRowId} defaultPagination={paged} />,
    );
    expect(names()).toEqual(["Priya Raman", "Tomas Lindqvist", "Amara Okafor"]);
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });

  it("shows numbered page buttons in one Pagination landmark", () => {
    const { container } = render(
      <DataTable columns={columns} data={members} getRowId={getRowId} defaultPagination={paged} />,
    );
    const landmarks = within(container).getAllByRole("navigation");
    expect(landmarks).toHaveLength(1);
    expect(landmarks[0]).toHaveAccessibleName("Pagination");
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Page 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 3" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });

  it("jumps to a page when its number is clicked", async () => {
    const onPaginationChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        defaultPagination={paged}
        onPaginationChange={onPaginationChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(names()).toEqual(["Sofia Reyes"]);
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 2, pageSize: 3 });
  });

  it("moves forward and back with the pager buttons", async () => {
    render(
      <DataTable columns={columns} data={members} getRowId={getRowId} defaultPagination={paged} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(names()).toEqual(["Jordan Ellis", "Mei Tanaka", "Lucas Moreau"]);
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(names()).toEqual(["Sofia Reyes"]);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });

  it("changes the number of rows per page with the page size select", async () => {
    const onPaginationChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        defaultPagination={paged}
        pageSizeOptions={[3, 5]}
        onPaginationChange={onPaginationChange}
      />,
    );
    await userEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
    await userEvent.click(await screen.findByRole("option", { name: "5" }));
    expect(names()).toHaveLength(5);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 5 });
  });

  it("returns to the first page when a filter changes the result set", async () => {
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        defaultPagination={paged}
        searchable
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.type(screen.getByRole("searchbox"), "platform");
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
    expect(names()).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("shows every row and no pager when paging is off", () => {
    const { container } = render(
      <DataTable columns={columns} data={members} getRowId={getRowId} paginated={false} />,
    );
    expect(names()).toHaveLength(members.length);
    expect(within(container).queryAllByRole("navigation")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Page 1" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Pagination" })).toBeNull();
  });
});

describe("DataTable selection", () => {
  it("selects a row and reports its id", async () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row 2" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["m2"]);
    expect(screen.getByRole("checkbox", { name: "Select row 2" })).toBeChecked();
  });

  it("shows the header checkbox as mixed when only some page rows are selected", async () => {
    render(<DataTable columns={columns} data={members} getRowId={getRowId} selectable />);
    const all = screen.getByRole("checkbox", { name: "Select all rows on this page" });
    expect(all).not.toBeChecked();

    await userEvent.click(screen.getByRole("checkbox", { name: "Select row 1" }));
    expect(all).toHaveAttribute("aria-checked", "mixed");
  });

  it("selects only the rows on the current page with the header checkbox", async () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        selectable
        defaultPagination={{ pageIndex: 0, pageSize: 3 }}
        onSelectionChange={onSelectionChange}
      />,
    );
    const all = screen.getByRole("checkbox", { name: "Select all rows on this page" });
    await userEvent.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["m1", "m2", "m3"]);
    expect(all).toBeChecked();

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(all).not.toBeChecked();
  });

  it("clears the page when the header checkbox is clicked with every row selected", async () => {
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        selectable
        defaultSelection={["m1", "m2", "m3", "m4", "m5"]}
        defaultPagination={{ pageIndex: 0, pageSize: 5 }}
      />,
    );
    const all = screen.getByRole("checkbox", { name: "Select all rows on this page" });
    expect(all).toBeChecked();
    await userEvent.click(all);
    expect(screen.queryAllByRole("checkbox", { checked: true })).toHaveLength(0);
  });

  it("keeps selection by row id when the sort order changes", async () => {
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        selectable
        defaultSelection={["m1"]}
      />,
    );
    await userEvent.click(within(header("Name")).getByRole("button"));
    const checked = screen.getAllByRole("checkbox", { checked: true });
    const row = checked[0]?.closest("tr");
    expect(row).toHaveTextContent("Priya Raman");
  });

  it("works controlled: the prop decides what is checked", async () => {
    function Controlled() {
      const [selection, setSelection] = useState<string[]>(["m3"]);
      return (
        <DataTable
          columns={columns}
          data={members}
          getRowId={getRowId}
          selectable
          selection={selection}
          onSelectionChange={setSelection}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByRole("checkbox", { name: "Select row 3" })).toBeChecked();
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row 4" }));
    expect(screen.getByRole("checkbox", { name: "Select row 3" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select row 4" })).toBeChecked();
  });
});

describe("DataTable empty and loading states", () => {
  it("shows an empty state when there is no data", () => {
    render(<DataTable columns={columns} data={[]} labels={{ emptyTitle: "No members" }} />);
    expect(screen.getByRole("heading", { name: "No members" })).toBeInTheDocument();
  });

  it("shows custom empty content in place of the default", () => {
    render(<DataTable columns={columns} data={[]} empty={<p>Invite your first teammate.</p>} />);
    expect(screen.getByText("Invite your first teammate.")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("replaces rows with skeletons, marks the table busy and announces loading", () => {
    render(
      <DataTable
        aria-label="Team"
        columns={columns}
        data={members}
        getRowId={getRowId}
        loading
        loadingRows={3}
      />,
    );
    expect(screen.getByRole("table", { name: "Team" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    expect(screen.queryByText("Priya Raman")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(1 + 3);
  });

  it("translates built-in strings through labels", () => {
    render(
      <DataTable
        columns={columns}
        data={members}
        getRowId={getRowId}
        selectable
        defaultPagination={{ pageIndex: 0, pageSize: 3 }}
        labels={{
          selectAll: "Alle auswählen",
          pagination: "Seiten",
          previousPage: "Zurück",
          nextPage: "Weiter",
          pageButton: (page) => `Seite ${page}`,
          pageStatus: (page, count) => `Seite ${page} von ${count}`,
        }}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Alle auswählen" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Seiten" })).toBeInTheDocument();
    for (const name of ["Zurück", "Weiter", "Seite 1", "Seite 2", "Seite 3"]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
    expect(screen.getByText("Seite 1 von 3")).toBeInTheDocument();
  });
});

describe("DataTable virtualisation", () => {
  const rowHeight = 40;
  const viewport = 400;
  const many: Member[] = Array.from({ length: 5000 }, (_, index) => ({
    id: `r${index}`,
    name: `Member ${index}`,
    team: "Platform",
    age: 20 + (index % 40),
  }));

  it("renders only a window of rows and reports the full count to assistive technology", () => {
    // jsdom has no layout, so give the scroll area the size TanStack Virtual reads.
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(viewport);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={many}
        getRowId={getRowId}
        virtualize
        rowHeight={rowHeight}
        maxHeight={viewport}
      />,
    );
    const table = screen.getByRole("table", { name: "Members" });
    const rows = within(table).getAllByRole("row");
    expect(rows.length).toBeGreaterThan(viewport / rowHeight);
    expect(rows.length).toBeLessThan(50);
    expect(table).toHaveAttribute("aria-rowcount", String(many.length + 1));
    expect(rows[0]).toHaveAttribute("aria-rowindex", "1");
    expect(rows[1]).toHaveAttribute("aria-rowindex", "2");
    expect(screen.getByText("Member 0")).toBeInTheDocument();
    expect(screen.queryByText("Member 4999")).toBeNull();
  });

  it("keeps the header sticky and does not render a pager", () => {
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(viewport);
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={many}
        getRowId={getRowId}
        virtualize
      />,
    );
    expect(screen.getByRole("table")).toHaveAttribute("data-sticky-header");
    expect(screen.queryByRole("navigation", { name: "Pagination" })).toBeNull();
  });
});
