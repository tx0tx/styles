"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface TableOfContentsItem {
  /** The `id` of the heading this entry links to. */
  id: string;
  /** Text of the link, normally the heading's own text. */
  label: ReactNode;
  /** Heading level, 1 to 6. An entry nests under the closest earlier entry with a lower level. */
  level: number;
}

interface TocNode {
  item: TableOfContentsItem;
  children: TocNode[];
}

function buildTree(items: TableOfContentsItem[]): TocNode[] {
  const roots: TocNode[] = [];
  const ancestors: TocNode[] = [];
  for (const item of items) {
    const node: TocNode = { item, children: [] };
    while ((ancestors.at(-1)?.item.level ?? 0) >= item.level) ancestors.pop();
    (ancestors.at(-1)?.children ?? roots).push(node);
    ancestors.push(node);
  }
  return roots;
}

function TocList({ nodes, activeId }: { nodes: TocNode[]; activeId: string | undefined }) {
  return (
    <ul className="jp-toc__list">
      {nodes.map(({ item, children }) => (
        <li key={item.id} className="jp-toc__item">
          <a
            className="jp-toc__link"
            href={`#${item.id}`}
            aria-current={item.id === activeId ? "location" : undefined}
          >
            {item.label}
          </a>
          {children.length > 0 ? <TocList nodes={children} activeId={activeId} /> : null}
        </li>
      ))}
    </ul>
  );
}

export interface TableOfContentsProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "onChange" | "children"> {
  /**
   * Accessible name of the navigation landmark. Translate it with the rest of the UI.
   * @default "On this page"
   */
  "aria-label"?: string;
  /** The headings to link to, in document order. */
  items: TableOfContentsItem[];
  /**
   * `id` of the entry to highlight. When given it overrides scroll-spying, so you can drive the highlight from your own state.
   */
  activeId?: string;
  /** Called with the `id` of the entry that scroll-spying highlights as the reader scrolls. */
  onActiveChange?: (id: string | undefined) => void;
  /**
   * Margin around the viewport that decides when a heading counts as being read, as an IntersectionObserver `rootMargin`. The default treats a heading as current while it is in the top third of the viewport.
   * @default "0px 0px -66% 0px"
   */
  rootMargin?: string;
}

/** A list of links to the headings of the current page, nested by level, with the heading being read highlighted. */
export const TableOfContents = forwardRef<HTMLElement, TableOfContentsProps>(
  function TableOfContents(props, ref) {
    const {
      "aria-label": ariaLabel = "On this page",
      items,
      activeId: activeIdProp,
      onActiveChange,
      rootMargin = "0px 0px -66% 0px",
      className,
      ...rest
    } = useDefaults("TableOfContents", props);
    const [activeId, setActiveId] = useControllableState<string | undefined>({
      value: activeIdProp,
      defaultValue: undefined,
      onChange: onActiveChange,
    });
    const setActiveIdRef = useRef(setActiveId);
    setActiveIdRef.current = setActiveId;
    // Ids cannot contain whitespace, so joining them gives the effect a stable dependency
    // even when the caller passes a new array every render.
    const idKey = items.map(({ id }) => id).join(" ");

    useEffect(() => {
      if (typeof IntersectionObserver === "undefined") return;
      const ids = idKey.split(" ").filter(Boolean);
      const visible = new Set<string>();
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting) visible.add(target.id);
            else visible.delete(target.id);
          }
          // Several headings can be in view at once; the earliest in the document is the one being read.
          const first = ids.find((id) => visible.has(id));
          if (first !== undefined) setActiveIdRef.current(first);
        },
        { rootMargin },
      );
      for (const id of ids) {
        const heading = document.getElementById(id);
        if (heading) observer.observe(heading);
      }
      return () => observer.disconnect();
    }, [idKey, rootMargin]);

    return (
      <nav ref={ref} className={cx("jp-toc", className)} aria-label={ariaLabel} {...rest}>
        <TocList nodes={buildTree(items)} activeId={activeId} />
      </nav>
    );
  },
);
