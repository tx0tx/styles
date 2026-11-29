import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { AnchorHTMLAttributes } from "react";
import { describe, expect, it, vi } from "vitest";
import { getPaginationRange, Pagination } from "./pagination.tsx";

const range = (page: number, count: number, siblingCount = 1, boundaryCount = 1) =>
  getPaginationRange({ page, count, siblingCount, boundaryCount });

describe("getPaginationRange", () => {
  it("lists every page when they all fit", () => {
    expect(range(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("returns nothing for zero pages", () => {
    expect(range(1, 0)).toEqual([]);
  });

  it("returns the single page for one page", () => {
    expect(range(1, 1)).toEqual([1]);
  });

  it("puts one ellipsis at the end near the start", () => {
    expect(range(1, 10)).toEqual([1, 2, 3, 4, 5, "end-ellipsis", 10]);
  });

  it("puts one ellipsis at the start near the end", () => {
    expect(range(10, 10)).toEqual([1, "start-ellipsis", 6, 7, 8, 9, 10]);
  });

  it("puts an ellipsis on both sides in the middle", () => {
    expect(range(5, 10)).toEqual([1, "start-ellipsis", 4, 5, 6, "end-ellipsis", 10]);
  });

  it("shows a page instead of an ellipsis that would hide only one page", () => {
    expect(range(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("widens the window with siblingCount", () => {
    expect(range(10, 20, 2)).toEqual([1, "start-ellipsis", 8, 9, 10, 11, 12, "end-ellipsis", 20]);
  });

  it("keeps more pages at the edges with boundaryCount", () => {
    expect(range(5, 10, 0, 2)).toEqual([1, 2, "start-ellipsis", 5, "end-ellipsis", 9, 10]);
  });

  it("keeps the same number of items on every page so the control never changes width", () => {
    const lengths = Array.from({ length: 10 }, (_, index) => range(index + 1, 10).length);
    expect(new Set(lengths)).toEqual(new Set([7]));
  });
});

describe("Pagination in button mode", () => {
  it("calls onPageChange and moves the current page when uncontrolled", async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={10} defaultPage={1} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
  });

  it("steps with previous and next", async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={10} defaultPage={5} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange.mock.calls).toEqual([[6], [5]]);
  });

  it("disables previous on the first page and next on the last", () => {
    const { rerender } = render(<Pagination count={4} page={1} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
    rerender(<Pagination count={4} page={4} />);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("does not move while controlled until the page prop changes", async () => {
    const onPageChange = vi.fn();
    const { rerender } = render(<Pagination count={10} page={2} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    rerender(<Pagination count={10} page={3} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
  });

  it("does not call onPageChange for the page that is already current", async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={10} page={2} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("jumps to the first and last page with showFirstLast", async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={10} page={5} showFirstLast onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Last page" }));
    await userEvent.click(screen.getByRole("button", { name: "First page" }));
    expect(onPageChange.mock.calls).toEqual([[10], [1]]);
  });

  it("uses translated labels", () => {
    render(
      <Pagination
        count={5}
        page={2}
        aria-label="Résultats"
        previousLabel="Précédent"
        pageLabel={(page) => `Aller à la page ${page}`}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Résultats" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Précédent" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aller à la page 3" })).toBeInTheDocument();
  });

  it("hides the ellipses from assistive technology", () => {
    const { container } = render(<Pagination count={20} page={10} />);
    const ellipses = container.querySelectorAll(".jp-pagination__ellipsis span");
    expect(ellipses).toHaveLength(2);
    for (const ellipsis of ellipses) expect(ellipsis).toHaveAttribute("aria-hidden", "true");
  });
});

describe("Pagination in link mode", () => {
  it("renders anchors whose href comes from getHref", () => {
    render(<Pagination count={5} page={2} getHref={(page) => `/news?page=${page}`} />);
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "/news?page=3");
    expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute(
      "href",
      "/news?page=1",
    );
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });

  it("renders an end control without an href as a disabled link", () => {
    render(<Pagination count={5} page={1} getHref={(page) => `/news?page=${page}`} />);
    const previous = screen.getByRole("link", { name: "Previous page" });
    expect(previous).not.toHaveAttribute("href");
    expect(previous).toHaveAttribute("aria-disabled", "true");
  });

  it("hands the href to a router link supplied through renderLink", () => {
    render(
      <Pagination
        count={5}
        page={1}
        getHref={(page) => `/news?page=${page}`}
        renderLink={(props) => <a {...props} data-router="true" />}
      />,
    );
    const link = screen.getByRole("link", { name: "Page 2" });
    expect(link).toHaveAttribute("data-router", "true");
    expect(link).toHaveAttribute("href", "/news?page=2");
  });

  it("still reports the choice through onPageChange", async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        count={5}
        page={1}
        getHref={(page) => `/news?page=${page}`}
        onPageChange={onPageChange}
        renderLink={(props) => (
          <a
            {...props}
            href={(props as AnchorHTMLAttributes<HTMLAnchorElement>).href}
            onClick={(event) => {
              event.preventDefault();
              props.onClick?.(event);
            }}
          />
        )}
      />,
    );
    await userEvent.click(screen.getByRole("link", { name: "Page 4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});

describe("Pagination compact variant", () => {
  it("shows the summary instead of page numbers", () => {
    render(<Pagination count={12} page={3} compact />);
    expect(screen.getByText("Page 3 of 12")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Page 4" })).not.toBeInTheDocument();
  });

  it("still steps with previous and next and uses a translated summary", async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        count={12}
        defaultPage={3}
        compact
        onPageChange={onPageChange}
        summaryLabel={(page, count) => `Página ${page} de ${count}`}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(screen.getByText("Página 4 de 12")).toBeInTheDocument();
  });
});
