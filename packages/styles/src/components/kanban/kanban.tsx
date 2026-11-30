"use client";

import {
  type ComponentPropsWithoutRef,
  createContext,
  type DragEvent,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { readingArrowKey } from "../../internal/arrow-key.ts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";
import { locateCard, moveCard } from "./move-card.ts";

export interface KanbanCardData {
  /** Unique across the whole board. */
  id: string;
  /** The card heading. Also used in announcements. */
  title: string;
  /** Supporting text under the title. */
  description?: string;
  /** Trailing content such as a Badge or an assignee Avatar. */
  footer?: ReactNode;
}

export interface KanbanColumnData {
  /** Unique across the board. */
  id: string;
  /** The column heading. Also used in announcements. */
  title: string;
  /** Cards in display order. */
  cards: KanbanCardData[];
}

export interface KanbanAnnouncementInfo {
  /** Title of the card being moved. */
  card: string;
  /** Title of the column the card is in. */
  column: string;
  /** 1-based position of the card in that column. */
  position: number;
  /** Number of cards in that column. */
  total: number;
}

export interface KanbanAnnouncements {
  /** Read when a card is picked up. */
  pickUp: (info: KanbanAnnouncementInfo) => string;
  /** Read after each keyboard move. */
  move: (info: KanbanAnnouncementInfo) => string;
  /** Read when a card is dropped, by keyboard or pointer. */
  drop: (info: KanbanAnnouncementInfo) => string;
  /** Read when a pick-up is cancelled and the card returns. */
  cancel: (info: KanbanAnnouncementInfo) => string;
}

const where = ({ column, position, total }: KanbanAnnouncementInfo) =>
  `${column}, position ${position} of ${total}`;

const DEFAULT_ANNOUNCEMENTS: KanbanAnnouncements = {
  pickUp: (info) =>
    `Picked up ${info.card}. ${where(info)}. Use the arrow keys to move, Enter to drop, Escape to cancel.`,
  move: (info) => `${info.card} moved to ${where(info)}.`,
  drop: (info) => `Dropped ${info.card}. ${where(info)}.`,
  cancel: (info) => `Move cancelled. ${info.card} is back in ${where(info)}.`,
};

const DEFAULT_INSTRUCTIONS =
  "Press Space or Enter to pick up this card, then use the arrow keys to move it, Enter to drop and Escape to cancel.";

interface Held {
  cardId: string;
  origin: KanbanColumnData[];
  draft: KanbanColumnData[];
}

interface DropTarget {
  columnId: string;
  index: number;
}

interface KanbanContextValue {
  heldId: string | null;
  draggingId: string | null;
  dropTarget: DropTarget | null;
  instructionsId: string;
  activate: (cardId: string) => void;
  keyDown: (event: KeyboardEvent<HTMLButtonElement>, cardId: string) => void;
  blur: (cardId: string) => void;
  dragStart: (event: DragEvent<HTMLElement>, cardId: string) => void;
  dragEnd: () => void;
  dragOver: (event: DragEvent<HTMLElement>, columnId: string, index: number) => void;
  drop: (event: DragEvent<HTMLElement>) => void;
}

const KanbanContext = createContext<KanbanContextValue | null>(null);

function useKanban(): KanbanContextValue {
  const context = useContext(KanbanContext);
  if (!context) throw new Error("KanbanColumn and KanbanCard must be rendered inside a Kanban.");
  return context;
}

export interface KanbanProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "children"> {
  /** The board: columns in order, each with its cards in order. The component never mutates it. */
  columns: KanbanColumnData[];
  /** Called with the new `columns` after a card is dropped in a different position. */
  onChange: (columns: KanbanColumnData[]) => void;
  /**
   * Level of the column headings. Pick it to fit the page outline.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /**
   * Live-region messages, merged over the English defaults. Translate all four for other languages.
   * @default English messages naming the card, column and position
   */
  announcements?: Partial<KanbanAnnouncements>;
  /**
   * How-to text that every card is described by. Translate it for non-English apps.
   * @default "Press Space or Enter to pick up this card, then use the arrow keys to move it, Enter to drop and Escape to cancel."
   */
  instructions?: string;
}

/** A board of columns and cards that can be reordered with the keyboard or by dragging. */
export const Kanban = forwardRef<HTMLDivElement, KanbanProps>(function Kanban(props, ref) {
  const {
    columns,
    onChange,
    headingLevel = 3,
    announcements,
    instructions = DEFAULT_INSTRUCTIONS,
    className,
    ...rest
  } = useDefaults("Kanban", props);
  const messages = { ...DEFAULT_ANNOUNCEMENTS, ...announcements };
  const rootRef = useRef<HTMLDivElement | null>(null);
  const focusRequest = useRef<string | null>(null);
  const instructionsId = useId();
  const [held, setHeld] = useState<Held | null>(null);
  const [drag, setDrag] = useState<{ cardId: string; target: DropTarget | null } | null>(null);
  const [message, setMessage] = useState("");
  const shown = held?.draft ?? columns;

  // Moving a card re-parents its element, which drops focus; put it back on the same card.
  useEffect(() => {
    const cardId = focusRequest.current;
    if (cardId === null) return;
    focusRequest.current = null;
    const buttons = rootRef.current?.querySelectorAll<HTMLElement>("[data-card-id]") ?? [];
    for (const button of buttons) if (button.dataset.cardId === cardId) button.focus();
  });

  const announce = (
    kind: keyof KanbanAnnouncements,
    source: readonly KanbanColumnData[],
    cardId: string,
  ) => {
    const location = locateCard(source, cardId);
    const column = location ? source[location.columnIndex] : undefined;
    const card = location ? column?.cards[location.index] : undefined;
    if (!(location && column && card)) return;
    setMessage(
      messages[kind]({
        card: card.title,
        column: column.title,
        position: location.index + 1,
        total: column.cards.length,
      }),
    );
  };

  const keyboardMove = (current: Held, key: string): KanbanColumnData[] | null => {
    const from = locateCard(current.draft, current.cardId);
    if (!from) return null;
    const column = current.draft[from.columnIndex];
    if (!column) return null;
    if (key === "ArrowUp" || key === "ArrowDown") {
      const index = from.index + (key === "ArrowUp" ? -1 : 1);
      if (index < 0 || index >= column.cards.length) return null;
      return moveCard(current.draft, current.cardId, column.id, index);
    }
    const target = current.draft[from.columnIndex + (key === "ArrowLeft" ? -1 : 1)];
    if (!target) return null;
    const index = Math.min(from.index, target.cards.length);
    return moveCard(current.draft, current.cardId, target.id, index);
  };

  const context: KanbanContextValue = {
    heldId: held?.cardId ?? null,
    draggingId: drag?.cardId ?? null,
    dropTarget: drag?.target ?? null,
    instructionsId,
    activate: (cardId) => {
      if (!held) {
        setHeld({ cardId, origin: columns, draft: columns });
        announce("pickUp", columns, cardId);
        return;
      }
      if (held.cardId !== cardId) return;
      const before = locateCard(held.origin, cardId);
      const after = locateCard(held.draft, cardId);
      const moved = before?.columnIndex !== after?.columnIndex || before?.index !== after?.index;
      if (moved) onChange(held.draft);
      announce("drop", held.draft, cardId);
      setHeld(null);
    },
    keyDown: (event, cardId) => {
      if (!held || held.cardId !== cardId) return;
      if (event.key === "Escape") {
        event.preventDefault();
        announce("cancel", held.origin, cardId);
        setHeld(null);
        return;
      }
      if (!event.key.startsWith("Arrow")) return;
      event.preventDefault();
      const draft = keyboardMove(held, readingArrowKey(event.key, event.currentTarget));
      if (!draft) return;
      focusRequest.current = cardId;
      setHeld({ ...held, draft });
      announce("move", draft, cardId);
    },
    blur: (cardId) => {
      if (held?.cardId !== cardId || focusRequest.current !== null) return;
      announce("cancel", held.origin, cardId);
      setHeld(null);
    },
    dragStart: (event, cardId) => {
      if (held) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", cardId);
      setDrag({ cardId, target: null });
    },
    dragEnd: () => setDrag(null),
    dragOver: (event, columnId, index) => {
      if (!drag) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      if (drag.target?.columnId === columnId && drag.target.index === index) return;
      setDrag({ ...drag, target: { columnId, index } });
    },
    drop: (event) => {
      if (!drag) return;
      event.preventDefault();
      if (drag.target) {
        const next = moveCard(columns, drag.cardId, drag.target.columnId, drag.target.index);
        onChange(next);
        announce("drop", next, drag.cardId);
      }
      setDrag(null);
    },
  };

  return (
    <KanbanContext.Provider value={context}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping. */}
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="group"
        className={cx("jp-kanban", className)}
        {...rest}
      >
        {shown.map((column) => {
          const cards = column.cards.filter((card) => card.id !== drag?.cardId);
          const target = drag?.target?.columnId === column.id ? drag.target.index : null;
          return (
            <KanbanColumn
              key={column.id}
              value={column.id}
              title={column.title}
              count={column.cards.length}
              headingLevel={headingLevel}
            >
              {column.cards.map((card) => {
                const slot = cards.findIndex((item) => item.id === card.id);
                const edge =
                  target === null || slot === -1
                    ? undefined
                    : slot === target
                      ? "before"
                      : slot === cards.length - 1 && target === cards.length
                        ? "after"
                        : undefined;
                return (
                  <KanbanCard
                    key={card.id}
                    value={card.id}
                    title={card.title}
                    description={card.description}
                    footer={card.footer}
                    dropEdge={edge}
                  />
                );
              })}
            </KanbanColumn>
          );
        })}
        <VisuallyHidden id={instructionsId}>{instructions}</VisuallyHidden>
        <VisuallyHidden role="status">{message}</VisuallyHidden>
      </div>
    </KanbanContext.Provider>
  );
});

export interface KanbanColumnProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** The column id, matching `KanbanColumnData.id`. */
  value: string;
  /** The column heading. */
  title: ReactNode;
  /** Number of cards, shown beside the heading. */
  count?: number;
  /**
   * Level of the heading.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** One lane of the board: a heading and its list of cards. It is also the drop target for dragging. */
export const KanbanColumn = forwardRef<HTMLElement, KanbanColumnProps>(function KanbanColumn(
  { value, title, count, headingLevel = 3, className, children, ...rest },
  ref,
) {
  const kanban = useKanban();
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;
  const listRef = useRef<HTMLUListElement>(null);

  // The drop slot is the number of other cards whose midpoint is above the pointer.
  const slotAt = (clientY: number) => {
    const items = Array.from(listRef.current?.children ?? []).filter(
      (item) => !item.hasAttribute("data-dragging"),
    );
    return items.filter((item) => {
      const box = item.getBoundingClientRect();
      return clientY > box.top + box.height / 2;
    }).length;
  };

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className={cx("jp-kanban__column", className)}
      data-drop-target={kanban.dropTarget?.columnId === value ? "" : undefined}
      onDragOver={(event) => kanban.dragOver(event, value, slotAt(event.clientY))}
      onDrop={kanban.drop}
      {...rest}
    >
      <header className="jp-kanban__column-header">
        <Heading id={headingId} className="jp-kanban__column-title">
          {title}
        </Heading>
        {count === undefined ? null : (
          <span className="jp-kanban__count" aria-hidden="true">
            {count}
          </span>
        )}
      </header>
      <ul ref={listRef} className="jp-kanban__list">
        {children}
      </ul>
    </section>
  );
});

export interface KanbanCardProps extends Omit<ComponentPropsWithoutRef<"li">, "title"> {
  /** The card id, matching `KanbanCardData.id`. */
  value: string;
  /** The card heading. */
  title: string;
  /** Supporting text under the title. */
  description?: string | undefined;
  /** Trailing content such as a Badge or an Avatar. */
  footer?: ReactNode;
  /** Draws the drop indicator on the top or bottom edge while another card is dragged over. */
  dropEdge?: "before" | "after" | undefined;
}

/** One card. Focus it and press Space or Enter to pick it up, or drag it with a pointer. */
export const KanbanCard = forwardRef<HTMLLIElement, KanbanCardProps>(function KanbanCard(
  { value, title, description, footer, dropEdge, className, ...rest },
  ref,
) {
  const kanban = useKanban();
  const held = kanban.heldId === value;

  return (
    <li
      ref={ref}
      className={cx("jp-kanban__card", className)}
      draggable
      data-held={held ? "" : undefined}
      data-dragging={kanban.draggingId === value ? "" : undefined}
      data-drop-edge={dropEdge}
      onDragStart={(event) => kanban.dragStart(event, value)}
      onDragEnd={kanban.dragEnd}
      {...rest}
    >
      <button
        type="button"
        className="jp-kanban__card-button"
        data-card-id={value}
        aria-pressed={held}
        aria-describedby={kanban.instructionsId}
        onClick={() => kanban.activate(value)}
        onKeyDown={(event) => kanban.keyDown(event, value)}
        onBlur={() => kanban.blur(value)}
      >
        <span className="jp-kanban__card-title">{title}</span>
        {description ? <span className="jp-kanban__card-description">{description}</span> : null}
      </button>
      {footer ? <div className="jp-kanban__card-footer">{footer}</div> : null}
    </li>
  );
});
