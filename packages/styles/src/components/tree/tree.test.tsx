import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import treeMeta from "./tree.meta.ts";
import { Tree, TreeItem } from "./tree.tsx";

function renderTree(props: Partial<Parameters<typeof Tree>[0]> = {}) {
  return render(
    <Tree aria-label="Files" {...props}>
      <TreeItem value="src" label="src">
        <TreeItem value="button" label="button.tsx" />
        <TreeItem value="card" label="card.tsx" />
      </TreeItem>
      <TreeItem value="docs" label="docs">
        <TreeItem value="intro" label="intro.md" />
      </TreeItem>
      <TreeItem value="license" label="LICENSE" />
      <TreeItem value="locked" label="locked.txt" disabled />
    </Tree>,
  );
}

const item = (name: string) => screen.getByRole("treeitem", { name });

describe("Tree", () => {
  it("exposes the tree pattern roles and a single tab stop", async () => {
    renderTree();
    expect(screen.getByRole("tree", { name: "Files" })).toBeTruthy();
    const stops = screen.getAllByRole("treeitem").filter((node) => node.tabIndex === 0);
    expect(stops).toEqual([item("src")]);
  });

  it("moves focus with the arrow keys over visible items only", async () => {
    renderTree();
    await userEvent.tab();
    expect(document.activeElement).toBe(item("src"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(item("docs"));
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(item("src"));
  });

  it("jumps to the first and last item with Home and End, skipping disabled ones", async () => {
    renderTree();
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(item("LICENSE"));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(item("src"));
  });

  it("expands a branch with ArrowRight and enters it with a second press", async () => {
    renderTree();
    await userEvent.tab();
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
    await userEvent.keyboard("{ArrowRight}");
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("treeitem", { name: "button.tsx" })).toBeTruthy();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(item("button.tsx"));
  });

  it("moves to the parent with ArrowLeft and then collapses it", async () => {
    renderTree({ defaultExpanded: ["src"] });
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(item("button.tsx"));
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(item("src"));
    await userEvent.keyboard("{ArrowLeft}");
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("treeitem", { name: "button.tsx" })).toBeNull();
  });

  it("selects the focused item with Enter and keeps one selection", async () => {
    const onSelectedChange = vi.fn();
    renderTree({ onSelectedChange });
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(item("src").getAttribute("aria-selected")).toBe("true");
    await userEvent.keyboard("{ArrowDown}{ }");
    expect(item("src").getAttribute("aria-selected")).toBe("false");
    expect(item("docs").getAttribute("aria-selected")).toBe("true");
    expect(onSelectedChange).toHaveBeenLastCalledWith("docs");
  });

  it("expands and selects with the pointer", async () => {
    renderTree();
    await userEvent.click(item("docs"));
    expect(item("docs").getAttribute("aria-selected")).toBe("true");
    await userEvent.click(item("docs").querySelector(".jp-tree__chevron") as Element);
    expect(item("docs").getAttribute("aria-expanded")).toBe("true");
  });

  it("reports expansion through onExpandedChange and respects the controlled value", async () => {
    const onExpandedChange = vi.fn();
    renderTree({ expanded: [], onExpandedChange });
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(onExpandedChange).toHaveBeenCalledWith(["src"]);
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
  });

  it("jumps to the next item starting with the typed letters", async () => {
    renderTree();
    await userEvent.tab();
    await userEvent.keyboard("l");
    expect(document.activeElement).toBe(item("LICENSE"));
  });

  it("ignores typing when type-ahead is off", async () => {
    renderTree({ typeAhead: false });
    await userEvent.tab();
    await userEvent.keyboard("l");
    expect(document.activeElement).toBe(item("src"));
  });

  it("does not select or expand a disabled item", async () => {
    renderTree();
    await userEvent.click(item("locked.txt"));
    expect(item("locked.txt").getAttribute("aria-selected")).toBe("false");
  });
});

describe("Tree in a right-to-left layout", () => {
  it("expands a branch with ArrowLeft and collapses it with ArrowRight", async () => {
    render(
      <div dir="rtl">
        <Tree aria-label="Files">
          <TreeItem value="src" label="src">
            <TreeItem value="button" label="button.tsx" />
          </TreeItem>
        </Tree>
      </div>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(item("src").getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{ArrowRight}");
    expect(item("src").getAttribute("aria-expanded")).toBe("false");
  });

  it("documents the swapped arrow keys in the a11y notes", () => {
    expect(treeMeta.a11y.join(" ")).toContain(
      "In a right-to-left layout Arrow Left and Right swap.",
    );
  });
});
