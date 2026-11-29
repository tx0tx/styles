import { useState } from "react";
import { Badge } from "../badge/badge.tsx";
import { Kanban, type KanbanColumnData } from "./kanban.tsx";

const INITIAL: KanbanColumnData[] = [
  {
    id: "todo",
    title: "To do",
    cards: [
      { id: "search", title: "Add search", description: "Full-text search across projects." },
      { id: "export", title: "CSV export", footer: <Badge size="sm">Medium</Badge> },
    ],
  },
  {
    id: "doing",
    title: "In progress",
    cards: [{ id: "billing", title: "Billing page", description: "Invoices and payment methods." }],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      {
        id: "login",
        title: "Login flow",
        footer: (
          <Badge tone="success" size="sm">
            Shipped
          </Badge>
        ),
      },
    ],
  },
];

export function Board() {
  const [columns, setColumns] = useState(INITIAL);
  return <Kanban aria-label="Sprint board" columns={columns} onChange={setColumns} />;
}

export function WithEmptyColumn() {
  const [columns, setColumns] = useState<KanbanColumnData[]>([
    {
      id: "backlog",
      title: "Backlog",
      cards: [
        { id: "dark-mode", title: "Dark mode" },
        { id: "sso", title: "Single sign-on" },
      ],
    },
    { id: "review", title: "In review", cards: [] },
  ]);
  return (
    <Kanban aria-label="Release board" columns={columns} onChange={setColumns} headingLevel={2} />
  );
}

export function Translated() {
  const [columns, setColumns] = useState<KanbanColumnData[]>([
    { id: "offen", title: "Offen", cards: [{ id: "a", title: "Bericht schreiben" }] },
    { id: "erledigt", title: "Erledigt", cards: [] },
  ]);
  return (
    <Kanban
      aria-label="Aufgabentafel"
      columns={columns}
      onChange={setColumns}
      instructions="Mit Leertaste oder Eingabe aufnehmen, mit den Pfeiltasten bewegen, mit Eingabe ablegen."
      announcements={{
        pickUp: ({ card }) => `${card} aufgenommen.`,
        move: ({ card, column, position }) => `${card} in ${column}, Position ${position}.`,
        drop: ({ card, column }) => `${card} in ${column} abgelegt.`,
        cancel: ({ card }) => `Abgebrochen. ${card} ist zurück.`,
      }}
    />
  );
}
