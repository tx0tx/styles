import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.tsx";

function Layout(props: Partial<Parameters<typeof ToggleGroup>[0]>) {
  return (
    <ToggleGroup aria-label="Layout" {...props}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
    </ToggleGroup>
  );
}

function pressed(name: string) {
  return screen.getByRole("button", { name }).getAttribute("aria-pressed");
}

describe("ToggleGroup", () => {
  it("is labelled as a group", () => {
    render(<Layout />);
    expect(screen.getByRole("group", { name: "Layout" })).toBeTruthy();
  });

  it("presses the default items", () => {
    render(<Layout defaultValue={["grid"]} />);
    expect(pressed("Grid")).toBe("true");
    expect(pressed("List")).toBe("false");
  });

  it("releases the other item when another is pressed in single mode", async () => {
    render(<Layout defaultValue={["list"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Grid" }));
    expect(pressed("Grid")).toBe("true");
    expect(pressed("List")).toBe("false");
  });

  it("keeps several items pressed in multiple mode", async () => {
    render(<Layout multiple />);
    await userEvent.click(screen.getByRole("button", { name: "List" }));
    await userEvent.click(screen.getByRole("button", { name: "Board" }));
    expect(pressed("List")).toBe("true");
    expect(pressed("Board")).toBe("true");
  });

  it("reports the full list of pressed values", async () => {
    const onValueChange = vi.fn();
    render(<Layout multiple defaultValue={["list"]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Grid" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["list", "grid"]);
  });

  it("follows a controlled value and only changes when the parent updates it", async () => {
    function Controlled() {
      const [value, setValue] = useState(["list"]);
      return <Layout value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Board" }));
    expect(pressed("Board")).toBe("true");
    expect(pressed("List")).toBe("false");
  });

  it("does not change a controlled value the parent ignores", async () => {
    render(<Layout value={["list"]} onValueChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Grid" }));
    expect(pressed("List")).toBe("true");
    expect(pressed("Grid")).toBe("false");
  });

  it("moves focus between items with the arrow keys", async () => {
    render(<Layout defaultValue={["list"]} />);
    screen.getByRole("button", { name: "List" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Grid" }));
  });

  it("toggles the focused item with Space", async () => {
    render(<Layout />);
    screen.getByRole("button", { name: "List" }).focus();
    await userEvent.keyboard(" ");
    expect(pressed("List")).toBe("true");
  });

  it("ignores clicks on every item when the group is disabled", async () => {
    render(<Layout disabled />);
    await userEvent.click(screen.getByRole("button", { name: "Grid" }));
    expect(pressed("Grid")).toBe("false");
  });
});
