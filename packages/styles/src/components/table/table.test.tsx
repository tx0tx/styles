import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table.tsx";

describe("Table", () => {
  it("wraps the table in a labelled, keyboard-focusable scroll region", () => {
    render(
      <Table scrollLabel="Invoices, scrollable">
        <TableCaption>Invoices</TableCaption>
      </Table>,
    );
    const region = screen.getByRole("region", { name: "Invoices, scrollable" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toContainElement(screen.getByRole("table", { name: "Invoices" }));
  });

  it("scopes header cells to columns unless told otherwise", () => {
    render(
      <Table aria-label="Totals">
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableHead scope="row">Seats</TableHead>
            <TableCell numeric>18</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("columnheader", { name: "Item" })).toHaveAttribute("scope", "col");
    expect(screen.getByRole("rowheader", { name: "Seats" })).toHaveAttribute("scope", "row");
  });

  it("end-aligns numeric cells unless an alignment is given", () => {
    render(
      <Table aria-label="Amounts">
        <TableBody>
          <TableRow>
            <TableCell numeric>1</TableCell>
            <TableCell numeric align="center">
              2
            </TableCell>
            <TableCell>3</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByText("1")).toHaveAttribute("data-align", "end");
    expect(screen.getByText("2")).toHaveAttribute("data-align", "center");
    expect(screen.getByText("3")).toHaveAttribute("data-align", "start");
  });

  it("maps option props to data attributes", () => {
    render(
      <Table aria-label="Options" density="compact" striped bordered hoverable stickyHeader />,
    );
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-density", "compact");
    for (const attribute of ["striped", "bordered", "hoverable", "sticky-header"]) {
      expect(table).toHaveAttribute(`data-${attribute}`);
    }
  });
});
