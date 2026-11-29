import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TableOfContents, type TableOfContentsItem } from "./table-of-contents.tsx";

class StubObserver {
  static instances: StubObserver[] = [];
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed = new Set<Element>();
  disconnected = false;

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    this.options = options;
    StubObserver.instances.push(this);
  }

  observe(target: Element) {
    this.observed.add(target);
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true;
  }

  takeRecords() {
    return [];
  }
}

const ITEMS: TableOfContentsItem[] = [
  { id: "overview", label: "Overview", level: 2 },
  { id: "install", label: "Installation", level: 2 },
  { id: "pnpm", label: "With pnpm", level: 3 },
  { id: "usage", label: "Usage", level: 2 },
];

function observer(): StubObserver {
  const [first] = StubObserver.instances;
  if (!first) throw new Error("TableOfContents never created an IntersectionObserver");
  return first;
}

/** Reports which headings are in view, as the real observer would after a scroll. */
function scrollTo(visible: Record<string, boolean>) {
  const entries = Object.entries(visible).map(([id, isIntersecting]) => {
    const target = document.getElementById(id);
    if (!target) throw new Error(`no heading #${id}`);
    return { target, isIntersecting } as unknown as IntersectionObserverEntry;
  });
  act(() => observer().callback(entries, observer() as unknown as IntersectionObserver));
}

const currentLinks = () =>
  screen.queryAllByRole("link").filter((link) => link.getAttribute("aria-current") === "location");

beforeEach(() => {
  StubObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", StubObserver);
  for (const { id } of ITEMS) {
    const heading = document.createElement("h2");
    heading.id = id;
    document.body.append(heading);
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const { id } of ITEMS) document.getElementById(id)?.remove();
});

describe("TableOfContents scroll-spy", () => {
  it("highlights nothing before any heading is reported", () => {
    render(<TableOfContents items={ITEMS} />);
    expect(currentLinks()).toEqual([]);
  });

  it("highlights the heading that scrolls into view", () => {
    render(<TableOfContents items={ITEMS} />);
    scrollTo({ install: true });
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Installation"]);
  });

  it("highlights the earliest heading when several are in view", () => {
    render(<TableOfContents items={ITEMS} />);
    scrollTo({ usage: true, install: true });
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Installation"]);
  });

  it("moves the highlight on as the reader scrolls past", () => {
    render(<TableOfContents items={ITEMS} />);
    scrollTo({ install: true });
    scrollTo({ install: false, usage: true });
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Usage"]);
  });

  it("keeps the last highlight while no heading is in view", () => {
    render(<TableOfContents items={ITEMS} />);
    scrollTo({ install: true });
    scrollTo({ install: false });
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Installation"]);
  });

  it("reports the observed heading through onActiveChange", () => {
    const onActiveChange = vi.fn();
    render(<TableOfContents items={ITEMS} onActiveChange={onActiveChange} />);
    scrollTo({ overview: true });
    expect(onActiveChange).toHaveBeenCalledWith("overview");
  });

  it("lets activeId override what scroll-spying observed", () => {
    render(<TableOfContents items={ITEMS} activeId="usage" />);
    scrollTo({ overview: true });
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Usage"]);
  });

  it("observes the headings that exist, with the rootMargin it was given", () => {
    const items = [...ITEMS, { id: "missing", label: "Gone", level: 2 }];
    render(<TableOfContents items={items} rootMargin="0px" />);
    expect(observer().observed.size).toBe(ITEMS.length);
    expect(observer().options).toEqual({ rootMargin: "0px" });
  });

  it("observes once even when the caller passes a new items array each render", () => {
    const { rerender } = render(<TableOfContents items={[...ITEMS]} />);
    rerender(<TableOfContents items={[...ITEMS]} />);
    expect(StubObserver.instances).toHaveLength(1);
  });

  it("disconnects the observer on unmount", () => {
    const { unmount } = render(<TableOfContents items={ITEMS} />);
    unmount();
    expect(observer().disconnected).toBe(true);
  });

  it("renders without an IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<TableOfContents items={ITEMS} />);
    expect(screen.getAllByRole("link")).toHaveLength(ITEMS.length);
  });
});

describe("TableOfContents structure", () => {
  it("links to each heading by id inside a named navigation landmark", () => {
    render(<TableOfContents items={ITEMS} aria-label="Sur cette page" />);
    expect(screen.getByRole("navigation", { name: "Sur cette page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Usage" })).toHaveAttribute("href", "#usage");
  });

  it("nests deeper levels in a list under the entry above", () => {
    render(<TableOfContents items={ITEMS} />);
    const installItem = screen.getByRole("link", { name: "Installation" }).closest("li");
    if (!installItem) throw new Error("missing list item");
    expect(within(installItem).getByRole("link", { name: "With pnpm" })).toBeInTheDocument();
    const overviewItem = screen.getByRole("link", { name: "Overview" }).closest("li");
    expect(overviewItem && within(overviewItem).queryByRole("list")).toBeNull();
  });
});
