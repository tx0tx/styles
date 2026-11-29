import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SearchInput } from "./search-input.tsx";

describe("SearchInput", () => {
  it("clears the text and returns focus to the field when the clear button is pressed", async () => {
    const onClear = vi.fn();
    render(<SearchInput aria-label="Search" defaultValue="query" onClear={onClear} />);
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    const input = screen.getByRole("searchbox", { name: "Search" });
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("offers the clear button only while there is text", async () => {
    render(<SearchInput aria-label="Search" />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole("searchbox"), "a");
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();
  });

  it("clears with Escape", async () => {
    render(<SearchInput aria-label="Search" defaultValue="query" />);
    await userEvent.click(screen.getByRole("searchbox"));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("calls onSearch with the text when Enter is pressed", async () => {
    const onSearch = vi.fn();
    render(<SearchInput aria-label="Search" onSearch={onSearch} />);
    await userEvent.type(screen.getByRole("searchbox"), "billing{Enter}");
    expect(onSearch).toHaveBeenCalledWith("billing");
  });

  it("reports each change through onValueChange when controlled", async () => {
    const onValueChange = vi.fn();
    render(<SearchInput aria-label="Search" value="ab" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("searchbox"), "c");
    expect(onValueChange).toHaveBeenLastCalledWith("abc");
    expect(screen.getByRole("searchbox")).toHaveValue("ab");
  });

  it("announces the loading label and marks the field busy", () => {
    render(<SearchInput aria-label="Search" loading loadingLabel="Recherche en cours" />);
    expect(screen.getByRole("status")).toHaveTextContent("Recherche en cours");
    expect(screen.getByRole("searchbox")).toHaveAttribute("aria-busy", "true");
  });

  it("hides the clear button while disabled", () => {
    render(<SearchInput aria-label="Search" defaultValue="query" disabled />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });
});
