import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { type ComponentType, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../../../../tools/axe.ts";
import * as examples from "./command-palette.examples.tsx";
import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteLoading,
  useCommandPaletteShortcut,
} from "./command-palette.tsx";

const EXAMPLES = Object.entries(examples) as [string, ComponentType][];
// Examples keep their own open delays (HoverCard up to 600 ms), so allow longer than the default wait.
const OPEN_TIMEOUT_MS = 3000;

afterEach(() => {
  vi.restoreAllMocks();
});

function Fixture({ onNew = () => {}, onRename = () => {} }) {
  return (
    <CommandPalette defaultOpen>
      <CommandPaletteInput />
      <CommandPaletteList>
        <CommandPaletteEmpty />
        <CommandPaletteGroup heading="Create">
          <CommandPaletteItem icon={<span>+</span>} shortcut="⌘N" onSelect={onNew}>
            New document
          </CommandPaletteItem>
        </CommandPaletteGroup>
        <CommandPaletteGroup heading="Document">
          <CommandPaletteItem keywords={["relabel"]} onSelect={onRename}>
            Rename
          </CommandPaletteItem>
          <CommandPaletteItem disabled>Archive</CommandPaletteItem>
        </CommandPaletteGroup>
      </CommandPaletteList>
    </CommandPalette>
  );
}

function pressShortcut(init: KeyboardEventInit) {
  return new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
}

describe("CommandPalette", () => {
  it("shows a named dialog with a search field and options", async () => {
    render(<Fixture />);
    expect(await screen.findByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "placeholder",
      "Type a command or search…",
    );
    expect(screen.getByRole("listbox", { name: "Suggestions" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("filters the items as the user types", async () => {
    render(<Fixture />);
    await userEvent.type(await screen.findByRole("combobox"), "ren");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Rename"]);
  });

  it("matches an item by its keywords", async () => {
    render(<Fixture />);
    await userEvent.type(await screen.findByRole("combobox"), "relabel");
    expect(screen.getByRole("option", { name: "Rename" })).toBeInTheDocument();
  });

  it("shows the empty message when nothing matches", async () => {
    render(<Fixture />);
    await userEvent.type(await screen.findByRole("combobox"), "zzzz");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(screen.getByText("No results found.")).toBeInTheDocument();
  });

  it("runs the selected item on Enter, closes the palette and reports the value", async () => {
    const onRename = vi.fn();
    render(<Fixture onRename={onRename} />);
    await userEvent.type(await screen.findByRole("combobox"), "ren");
    await userEvent.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledWith("Rename");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("moves the selection with the arrow keys before Enter runs it", async () => {
    const onNew = vi.fn();
    const onRename = vi.fn();
    render(<Fixture onNew={onNew} onRename={onRename} />);
    const search = await screen.findByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /New document/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(screen.getByRole("option", { name: "Rename" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    await userEvent.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(onNew).not.toHaveBeenCalled();
  });

  it("runs an item when it is clicked", async () => {
    const onNew = vi.fn();
    render(<Fixture onNew={onNew} />);
    await userEvent.click(await screen.findByRole("option", { name: /New document/ }));
    expect(onNew).toHaveBeenCalledWith("New document");
  });

  it("does not run a disabled item", async () => {
    const onSelect = vi.fn();
    render(
      <CommandPalette defaultOpen>
        <CommandPaletteInput />
        <CommandPaletteList>
          <CommandPaletteItem disabled onSelect={onSelect}>
            Archive
          </CommandPaletteItem>
        </CommandPaletteList>
      </CommandPalette>,
    );
    const option = await screen.findByRole("option", { name: "Archive" });
    expect(option).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(option);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("stays open after a choice when closeOnSelect is false", async () => {
    render(
      <CommandPalette defaultOpen>
        <CommandPaletteInput />
        <CommandPaletteList>
          <CommandPaletteItem closeOnSelect={false}>Toggle sidebar</CommandPaletteItem>
        </CommandPaletteList>
      </CommandPalette>,
    );
    await userEvent.click(await screen.findByRole("option", { name: "Toggle sidebar" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    render(<Fixture />);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("uses translated labels, placeholder and messages", async () => {
    render(
      <CommandPalette defaultOpen label="Befehlspalette">
        <CommandPaletteInput placeholder="Befehl suchen…" />
        <CommandPaletteList label="Vorschläge">
          <CommandPaletteEmpty>Keine Treffer.</CommandPaletteEmpty>
          <CommandPaletteLoading label="Lädt">Wird geladen…</CommandPaletteLoading>
        </CommandPaletteList>
      </CommandPalette>,
    );
    expect(await screen.findByRole("dialog", { name: "Befehlspalette" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Befehl suchen…")).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "Vorschläge" })).toBeInTheDocument();
    expect(screen.getByText("Keine Treffer.")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Lädt" })).toHaveTextContent("Wird geladen…");
  });

  it("renders the dialog inside the container element", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    render(
      <CommandPalette defaultOpen container={container}>
        <CommandPaletteInput />
        <CommandPaletteList>
          <CommandPaletteItem>Go home</CommandPaletteItem>
        </CommandPaletteList>
      </CommandPalette>,
    );
    expect(container).toContainElement(await screen.findByRole("dialog"));
    container.remove();
  });
});

function ShortcutFixture({ shortcutKey }: { shortcutKey?: string }) {
  const palette = useCommandPaletteShortcut(shortcutKey);
  const [ran, setRan] = useState(false);
  return (
    <>
      <p>{ran ? "ran" : "idle"}</p>
      <CommandPalette {...palette}>
        <CommandPaletteInput />
        <CommandPaletteList>
          <CommandPaletteItem onSelect={() => setRan(true)}>Run it</CommandPaletteItem>
        </CommandPaletteList>
      </CommandPalette>
    </>
  );
}

describe("useCommandPaletteShortcut", () => {
  it("opens the palette on Ctrl+K and toggles it closed on a second press", async () => {
    render(<ShortcutFixture />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("opens on Cmd+K", async () => {
    render(<ShortcutFixture />);
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("ignores the key without a modifier", async () => {
    render(<ShortcutFixture />);
    await userEvent.keyboard("k");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("prevents the browser default of the shortcut", () => {
    render(<ShortcutFixture />);
    const event = pressShortcut({ key: "k", ctrlKey: true });
    act(() => {
      document.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
  });

  it("listens for the key it is given", async () => {
    render(<ShortcutFixture shortcutKey="j" />);
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.keyboard("{Control>}j{/Control}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("removes its listener when the component unmounts", () => {
    const add = vi.spyOn(document, "addEventListener");
    const remove = vi.spyOn(document, "removeEventListener");
    const { unmount } = renderHook(() => useCommandPaletteShortcut());
    const added = add.mock.calls.filter(([type]) => type === "keydown");
    expect(added).toHaveLength(1);
    unmount();
    const removed = remove.mock.calls.filter(([type]) => type === "keydown");
    expect(removed).toHaveLength(1);
    expect(removed[0]?.[1]).toBe(added[0]?.[1]);
  });

  it("does nothing after unmount", () => {
    const { unmount } = renderHook(() => useCommandPaletteShortcut());
    unmount();
    const event = pressShortcut({ key: "k", ctrlKey: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("runs an item chosen from a palette opened by the shortcut", async () => {
    render(<ShortcutFixture />);
    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.click(await screen.findByRole("option", { name: "Run it" }));
    expect(screen.getByText("ran")).toBeInTheDocument();
  });
});

describe("CommandPalette examples", () => {
  it.each(EXAMPLES)("example %s passes axe with the palette open", async (_name, Example) => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getAllByRole("button")[0] as HTMLElement);
    await screen.findByRole("dialog", {}, { timeout: OPEN_TIMEOUT_MS });
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
