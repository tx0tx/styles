import type { KanbanColumnData } from "./kanban.tsx";

export interface CardLocation {
  columnIndex: number;
  index: number;
}

/** Finds a card by id, or undefined when no column holds it. */
export function locateCard(
  columns: readonly KanbanColumnData[],
  cardId: string,
): CardLocation | undefined {
  for (const [columnIndex, column] of columns.entries()) {
    const index = column.cards.findIndex((card) => card.id === cardId);
    if (index !== -1) return { columnIndex, index };
  }
  return undefined;
}

/** Returns a copy of `columns` with the card moved; `toIndex` counts the destination without the card. */
export function moveCard(
  columns: readonly KanbanColumnData[],
  cardId: string,
  toColumnId: string,
  toIndex: number,
): KanbanColumnData[] {
  const from = locateCard(columns, cardId);
  const card = from && columns[from.columnIndex]?.cards[from.index];
  if (!card) return [...columns];
  return columns.map((column) => {
    const cards = column.cards.filter((item) => item.id !== cardId);
    if (column.id === toColumnId) {
      cards.splice(Math.min(Math.max(toIndex, 0), cards.length), 0, card);
    }
    return { ...column, cards };
  });
}
