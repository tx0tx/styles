import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentSummary } from "./manifest-index.ts";
import { Navigation } from "./navigation.tsx";

const fixture: ComponentSummary[] = [
  { slug: "input", name: "Input", category: "forms", description: "A text field." },
  { slug: "select", name: "Select", category: "forms", description: "A list to pick from." },
  { slug: "button", name: "Button", category: "actions", description: "Starts an action." },
];

const KEY = "jp-gallery-nav-v1";

function stored(): unknown {
  return JSON.parse(localStorage.getItem(KEY) ?? "null");
}

function toggle(name: RegExp): HTMLElement {
  return screen.getByRole("button", { name });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("gallery navigation", () => {
  it("opens only the docs section by default", async () => {
    render(<Navigation route="/docs/theming" components={fixture} />);
    expect(toggle(/Docs/)).toHaveAttribute("aria-expanded", "true");
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Input" })).toBeNull();
    await userEvent.click(toggle(/Forms/));
    expect(screen.getByRole("link", { name: "Input" })).toBeInTheDocument();
  });

  it("remembers a section the user opened", async () => {
    const first = render(<Navigation route="/docs/theming" components={fixture} />);
    await userEvent.click(toggle(/Forms/));
    expect(stored()).toEqual(["docs", "forms"]);
    first.unmount();
    render(<Navigation route="/docs/theming" components={fixture} />);
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(toggle(/Forms/));
    expect(stored()).toEqual(["docs"]);
  });

  it("opens the section of the current page", () => {
    localStorage.setItem(KEY, JSON.stringify(["docs"]));
    render(<Navigation route="/components/input" components={fixture} />);
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Input" })).toHaveAttribute("aria-current", "page");
    expect(stored()).toContain("forms");
  });

  it.each([
    ["not json", () => localStorage.setItem(KEY, "not json")],
    ["a non-array object", () => localStorage.setItem(KEY, '{"a":1}')],
    [
      "a getItem that throws",
      () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
          throw new Error("blocked");
        });
      },
    ],
  ])("falls back to the default when storage is unreadable: %s", (_name, arrange) => {
    arrange();
    render(<Navigation route="/docs/theming" components={fixture} />);
    expect(toggle(/Docs/)).toHaveAttribute("aria-expanded", "true");
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "false");
  });

  it("still toggles when storage cannot be written", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<Navigation route="/docs/theming" components={fixture} />);
    await userEvent.click(toggle(/Forms/));
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(toggle(/Forms/));
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "false");
  });

  it("opens the stored sections on a route outside every section", () => {
    localStorage.setItem(KEY, JSON.stringify(["forms"]));
    render(<Navigation route="/nope" components={fixture} />);
    expect(toggle(/Forms/)).toHaveAttribute("aria-expanded", "true");
    expect(toggle(/Docs/)).toHaveAttribute("aria-expanded", "false");
  });

  it("shows item counts on category headings only", () => {
    render(<Navigation route="/docs/theming" components={fixture} />);
    expect(screen.getByRole("heading", { level: 2, name: /Forms/ }).textContent).toBe("Forms2");
    expect(screen.getByRole("heading", { level: 2, name: /Actions/ }).textContent).toBe("Actions1");
    expect(screen.getByRole("heading", { level: 2, name: /Docs/ }).textContent).toBe("Docs");
  });
});
