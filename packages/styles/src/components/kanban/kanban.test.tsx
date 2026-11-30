import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import kanbanMeta from "./kanban.meta.ts";
import { Kanban, type KanbanColumnData } from "./kanban.tsx";
import { moveCard } from "./move-card.ts";

const BOARD: KanbanColumnData[] = [
  {
    id: "todo",
    title: "To do",
    cards: [
      { id: "a", title: "Write docs" },
      { id: "b", title: "Fix login" },
    ],
  },
  { id: "doing", title: "Doing", cards: [{ id: "c", title: "Ship v2" }] },
  { id: "done", title: "Done", cards: [] },
];

function Board({ onChange }: { onChange?: (columns: KanbanColumnData[]) => void }) {
  const [columns, setColumns] = useState(BOARD);
  return (
    <Kanban
      aria-label="Board"
      columns={columns}
      onChange={(next) => {
        setColumns(next);
        onChange?.(next);
      }}
    />
  );
}

const card = (name: string) => screen.getByRole("button", { name: new RegExp(name) });
const titlesIn = (column: string) =>
  Array.from(
    screen.getByRole("region", { name: column }).querySelectorAll(".jp-kanban__card-title"),
  ).map((node) => node.textContent);

describe("Kanban", () => {
  it("renders labelled columns with their cards", () => {
    render(<Board />);
    expect(titlesIn("To do")).toEqual(["Write docs", "Fix login"]);
    expect(titlesIn("Done")).toEqual([]);
  });

  it("picks up a card with Space and announces its position", async () => {
    render(<Board />);
    card("Write docs").focus();
    await userEvent.keyboard(" ");
    expect(card("Write docs").getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("status").textContent).toContain(
      "Picked up Write docs. To do, position 1 of 2.",
    );
  });

  it("moves a card to the next column with ArrowRight and keeps focus on it", async () => {
    render(<Board />);
    card("Write docs").focus();
    await userEvent.keyboard("{Enter}{ArrowRight}");
    expect(titlesIn("To do")).toEqual(["Fix login"]);
    expect(titlesIn("Doing")).toEqual(["Write docs", "Ship v2"]);
    expect(document.activeElement).toBe(card("Write docs"));
    expect(screen.getByRole("status").textContent).toBe(
      "Write docs moved to Doing, position 1 of 2.",
    );
  });

  it("reorders within a column with ArrowDown", async () => {
    render(<Board />);
    card("Write docs").focus();
    await userEvent.keyboard("{Enter}{ArrowDown}");
    expect(titlesIn("To do")).toEqual(["Fix login", "Write docs"]);
    expect(screen.getByRole("status").textContent).toContain("position 2 of 2");
  });

  it("calls onChange once with the new board when the card is dropped", async () => {
    const onChange = vi.fn();
    render(<Board onChange={onChange} />);
    card("Write docs").focus();
    await userEvent.keyboard("{Enter}{ArrowRight}{ArrowRight}");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledOnce();
    const saved: KanbanColumnData[] = onChange.mock.calls[0]?.[0] ?? [];
    expect(saved.map((column) => column.cards.length)).toEqual([1, 1, 1]);
    expect(screen.getByRole("status").textContent).toBe(
      "Dropped Write docs. Done, position 1 of 1.",
    );
    expect(card("Write docs").getAttribute("aria-pressed")).toBe("false");
  });

  it("restores the original place and skips onChange on Escape", async () => {
    const onChange = vi.fn();
    render(<Board onChange={onChange} />);
    card("Write docs").focus();
    await userEvent.keyboard("{Enter}{ArrowRight}{Escape}");
    expect(titlesIn("To do")).toEqual(["Write docs", "Fix login"]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe(
      "Move cancelled. Write docs is back in To do, position 1 of 2.",
    );
  });

  it("does nothing at the edge of the board", async () => {
    render(<Board />);
    card("Write docs").focus();
    await userEvent.keyboard("{Enter}{ArrowLeft}{ArrowUp}");
    expect(titlesIn("To do")).toEqual(["Write docs", "Fix login"]);
  });

  it("does not call onChange when a card is dropped where it started", async () => {
    const onChange = vi.fn();
    render(<Board onChange={onChange} />);
    card("Fix login").focus();
    await userEvent.keyboard("{Enter}{Enter}");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("uses translated announcements", async () => {
    render(
      <Kanban
        aria-label="Tafel"
        columns={BOARD}
        onChange={() => {}}
        announcements={{ pickUp: ({ card: name }) => `${name} aufgenommen` }}
      />,
    );
    card("Fix login").focus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("status").textContent).toBe("Fix login aufgenommen");
  });
});

describe("moveCard", () => {
  it("moves a card into an empty column", () => {
    const next = moveCard(BOARD, "a", "done", 0);
    expect(next.map((column) => column.cards.map((item) => item.id))).toEqual([
      ["b"],
      ["c"],
      ["a"],
    ]);
  });

  it("clamps the index and leaves the input untouched", () => {
    const next = moveCard(BOARD, "a", "doing", 99);
    expect(next[1]?.cards.map((item) => item.id)).toEqual(["c", "a"]);
    expect(BOARD[0]?.cards).toHaveLength(2);
  });

  it("returns the board unchanged for an unknown card", () => {
    expect(moveCard(BOARD, "zzz", "done", 0)).toEqual(BOARD);
  });
});

describe("Kanban in a right-to-left layout", () => {
  it("moves a held card to the next column with ArrowLeft", async () => {
    render(
      <div dir="rtl">
        <Board />
      </div>,
    );
    card("Write docs").focus();
    await userEvent.keyboard("{Enter}{ArrowLeft}");
    expect(titlesIn("To do")).toEqual(["Fix login"]);
    expect(titlesIn("Doing")).toEqual(["Write docs", "Ship v2"]);
  });

  it("moves a held card back to the previous column with ArrowRight", async () => {
    render(
      <div dir="rtl">
        <Board />
      </div>,
    );
    card("Ship v2").focus();
    await userEvent.keyboard("{Enter}{ArrowRight}");
    expect(titlesIn("To do")).toEqual(["Ship v2", "Write docs", "Fix login"]);
    expect(titlesIn("Doing")).toEqual([]);
  });

  it("documents the swapped arrow keys in the a11y notes", () => {
    expect(kanbanMeta.a11y.join(" ")).toContain(
      "In a right-to-left layout Arrow Left and Right swap.",
    );
  });
});
