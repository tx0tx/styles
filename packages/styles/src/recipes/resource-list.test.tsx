import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { expect, it } from "vitest";
import { ResourceListPage } from "./resource-list.recipe.tsx";

function projectRows(container: HTMLElement): HTMLTableRowElement[] {
  return [...container.querySelectorAll("tbody tr")].filter(
    (row): row is HTMLTableRowElement =>
      row instanceof HTMLTableRowElement &&
      row.querySelector("td")?.getAttribute("colspan") === null,
  );
}

function firstCells(container: HTMLElement): string[] {
  return projectRows(container).map((row) => row.querySelector("td")?.textContent ?? "");
}

it("the resource list filters to an empty state and back", async () => {
  const user = userEvent.setup();
  const { container } = render(<ResourceListPage />);
  const search = screen.getByRole("searchbox", { name: "Search projects" });
  await user.type(search, "atlas");
  expect(firstCells(container)).toEqual(["Atlas"]);
  await user.clear(search);
  await user.type(search, "zzz");
  expect(screen.getByRole("heading", { name: "No projects match" })).not.toBeNull();
  expect(projectRows(container)).toHaveLength(0);
  await user.click(screen.getByRole("button", { name: "Reset filters" }));
  expect((search as HTMLInputElement).value).toBe("");
  expect(projectRows(container)).toHaveLength(5);
});

it("the resource list search matches owners case-insensitively", async () => {
  const user = userEvent.setup();
  const { container } = render(<ResourceListPage />);
  await user.type(screen.getByRole("searchbox", { name: "Search projects" }), "ADA");
  expect(firstCells(container)).toEqual(["Atlas", "Ember"]);
});
