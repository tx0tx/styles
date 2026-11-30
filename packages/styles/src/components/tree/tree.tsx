"use client";

import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  createContext,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { readingArrowKey } from "../../internal/arrow-key.ts";
import { cx } from "../../internal/cx.ts";
import { ChevronRightIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

/** A pause this long starts a new type-ahead search. */
const TYPEAHEAD_RESET_MS = 700;
const ITEM_SELECTOR = '[role="treeitem"]:not([aria-disabled="true"])';

interface TreeContextValue {
  expanded: readonly string[];
  selected: string | null;
  tabStop: string | null;
  setTabStop: (value: string) => void;
  toggle: (value: string) => void;
  select: (value: string) => void;
}

const TreeContext = createContext<TreeContextValue | null>(null);
const LevelContext = createContext(0);

function useTree(): TreeContextValue {
  const context = useContext(TreeContext);
  if (!context) throw new Error("TreeItem must be rendered inside a Tree.");
  return context;
}

function itemValue(element: Element): string {
  return (element as HTMLElement).dataset.value ?? "";
}

export interface TreeProps
  extends Omit<ComponentPropsWithoutRef<"ul">, "defaultValue" | "onChange" | "onSelect"> {
  /** Controlled list of expanded item values. */
  expanded?: string[];
  /**
   * Expanded item values when uncontrolled.
   * @default []
   */
  defaultExpanded?: string[];
  /** Called with the expanded item values whenever an item expands or collapses. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Controlled selected item value, or `null` for none. */
  selected?: string | null;
  /**
   * Selected item value when uncontrolled.
   * @default null
   */
  defaultSelected?: string | null;
  /** Called with the selected item value when the user selects an item. */
  onSelectedChange?: (selected: string | null) => void;
  /**
   * Jumps to the next visible item whose label starts with the typed characters.
   * @default true
   */
  typeAhead?: boolean;
}

/** A hierarchical list with expandable branches and one selected item, following the WAI-ARIA tree pattern. */
export const Tree = forwardRef<HTMLUListElement, TreeProps>(function Tree(props, ref) {
  const {
    expanded: expandedProp,
    defaultExpanded = [],
    onExpandedChange,
    selected: selectedProp,
    defaultSelected = null,
    onSelectedChange,
    typeAhead = true,
    className,
    onKeyDown,
    ...rest
  } = useDefaults("Tree", props);
  const rootRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLUListElement);
  const typed = useRef({ text: "", at: 0 });
  const [tabStop, setTabStop] = useState<string | null>(null);
  const [expanded, setExpanded] = useControllableState<string[]>({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [selected, setSelected] = useControllableState<string | null>({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  });

  // Exactly one item must be tabbable. If the current one was unmounted (its branch collapsed) or
  // none was chosen yet, hand the tab stop to the selected item or else the first visible one.
  useEffect(() => {
    const items = Array.from(rootRef.current?.querySelectorAll(ITEM_SELECTOR) ?? []);
    if (items.some((item) => itemValue(item) === tabStop)) return;
    const fallback = items.find((item) => itemValue(item) === selected) ?? items[0];
    if (fallback) setTabStop(itemValue(fallback));
  });

  const handleTypeAhead = (event: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(rootRef.current?.querySelectorAll(ITEM_SELECTOR) ?? []);
    const now = Date.now();
    const state = typed.current;
    state.text = now - state.at > TYPEAHEAD_RESET_MS ? event.key : state.text + event.key;
    state.at = now;
    const needle = state.text.toLowerCase();
    const current = items.findIndex((item) => item === document.activeElement);
    // A repeated single letter cycles through matches; a longer string refines the current one.
    const start = needle.length === 1 ? current + 1 : Math.max(current, 0);
    const ordered = [...items.slice(start), ...items.slice(0, start)];
    const match = ordered.find((item) =>
      item.querySelector(".jp-tree__label")?.textContent?.trim().toLowerCase().startsWith(needle),
    );
    (match as HTMLElement | undefined)?.focus();
  };

  return (
    <TreeContext.Provider
      value={{
        expanded,
        selected,
        tabStop,
        setTabStop,
        toggle: (value) =>
          setExpanded((current) =>
            current.includes(value)
              ? current.filter((item) => item !== value)
              : [...current, value],
          ),
        select: setSelected,
      }}
    >
      <ul
        ref={rootRef}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the WAI-ARIA tree pattern puts role=tree on a list with roving tabindex.
        role="tree"
        className={cx("jp-tree", className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          const isCharacter = event.key.length === 1 && event.key !== " ";
          const isModified = event.ctrlKey || event.metaKey || event.altKey;
          const onItem = (event.target as Element).getAttribute("role") === "treeitem";
          if (typeAhead && isCharacter && !isModified && onItem) handleTypeAhead(event);
        }}
        {...rest}
      />
    </TreeContext.Provider>
  );
});

export interface TreeItemProps
  extends Omit<ComponentPropsWithoutRef<"li">, "children" | "onSelect" | "value"> {
  /** Identifies the item in `expanded` and `selected`. Must be unique within the tree. */
  value: string;
  /** What the user reads. Type-ahead matches against its text. */
  label: ReactNode;
  /** Icon before the label, such as a folder or file. Hidden from assistive technology. */
  icon?: ReactNode;
  /** Trailing content such as a Badge with a count. */
  badge?: ReactNode;
  /**
   * Prevents selecting and expanding, and skips the item during arrow-key navigation.
   * @default false
   */
  disabled?: boolean;
  /** Nested TreeItems. An item with children is a branch and can expand. */
  children?: ReactNode;
}

/** One node of a Tree. Give it nested TreeItems as children to make it a branch. */
export const TreeItem = forwardRef<HTMLLIElement, TreeItemProps>(function TreeItem(
  { value, label, icon, badge, disabled = false, className, children, ...rest },
  ref,
) {
  const tree = useTree();
  const level = useContext(LevelContext) + 1;
  const isBranch = children !== undefined && children !== null && children !== false;
  const isExpanded = isBranch && tree.expanded.includes(value);

  const focusRelative = (element: HTMLElement, step: number | "first" | "last") => {
    const root = element.closest('[role="tree"]');
    const items = Array.from(root?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
    const index = items.indexOf(element);
    const target =
      step === "first"
        ? items[0]
        : step === "last"
          ? items[items.length - 1]
          : items[Math.min(Math.max(index + step, 0), items.length - 1)];
    target?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const element = event.currentTarget;
    switch (readingArrowKey(event.key, element)) {
      case "ArrowDown":
        focusRelative(element, 1);
        break;
      case "ArrowUp":
        focusRelative(element, -1);
        break;
      case "Home":
        focusRelative(element, "first");
        break;
      case "End":
        focusRelative(element, "last");
        break;
      case "ArrowRight":
        if (!isBranch) return;
        if (!isExpanded) tree.toggle(value);
        else {
          element.parentElement
            ?.querySelector<HTMLElement>(`:scope > ul ${ITEM_SELECTOR}`)
            ?.focus();
        }
        break;
      case "ArrowLeft":
        if (isExpanded) {
          tree.toggle(value);
        } else {
          element.parentElement?.parentElement
            ?.closest(".jp-tree__node")
            ?.querySelector<HTMLElement>(`:scope > ${ITEM_SELECTOR}`)
            ?.focus();
        }
        break;
      case "Enter":
      case " ":
        tree.select(value);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <li ref={ref} role="none" className={cx("jp-tree__node", className)} {...rest}>
      <div
        role="treeitem"
        className="jp-tree__item"
        data-value={value}
        data-selected={tree.selected === value ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        aria-level={level}
        aria-selected={tree.selected === value}
        aria-expanded={isBranch ? isExpanded : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={tree.tabStop === value ? 0 : -1}
        style={{ "--_level": level } as CSSProperties}
        onFocus={(event) => {
          if (event.target === event.currentTarget) tree.setTabStop(value);
        }}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          if (disabled) return;
          if ((event.target as Element).closest(".jp-tree__chevron")) tree.toggle(value);
          else tree.select(value);
        }}
      >
        <span className="jp-tree__chevron" aria-hidden="true">
          {isBranch ? <ChevronRightIcon /> : null}
        </span>
        {icon ? (
          <span className="jp-tree__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span className="jp-tree__label">{label}</span>
        {badge ? <span className="jp-tree__badge">{badge}</span> : null}
      </div>
      {isExpanded ? (
        <LevelContext.Provider value={level}>
          {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA tree pattern nests treeitems in a role=group list. */}
          <ul role="group" className="jp-tree__group">
            {children}
          </ul>
        </LevelContext.Provider>
      ) : null}
    </li>
  );
});
