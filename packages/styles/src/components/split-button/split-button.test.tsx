import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SplitButton } from "./split-button.tsx";

function renderSplit(overrides: Partial<Parameters<typeof SplitButton>[0]> = {}) {
  const onClick = vi.fn();
  const onSelectSquash = vi.fn();
  const onSelectRebase = vi.fn();
  render(
    <SplitButton
      aria-label="Merge options"
      onClick={onClick}
      items={[
        { value: "squash", label: "Squash and merge", onSelect: onSelectSquash },
        { value: "rebase", label: "Rebase and merge", onSelect: onSelectRebase },
        { value: "off", label: "Merge without waiting", disabled: true },
      ]}
      {...overrides}
    >
      Merge pull request
    </SplitButton>,
  );
  return { onClick, onSelectSquash, onSelectRebase };
}

describe("SplitButton", () => {
  it("runs the primary action without opening the menu", async () => {
    const { onClick } = renderSplit();
    await userEvent.click(screen.getByRole("button", { name: "Merge pull request" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens the menu from the trigger and runs the chosen item", async () => {
    const { onSelectRebase, onClick } = renderSplit();
    await userEvent.click(screen.getByRole("button", { name: "More actions" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Rebase and merge" }));
    expect(onSelectRebase).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("closes the menu after an item is chosen", async () => {
    renderSplit();
    await userEvent.click(screen.getByRole("button", { name: "More actions" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Squash and merge" }));
    // The menu unmounts after its exit animation.
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("opens with Enter, moves with ArrowDown and chooses with Enter", async () => {
    const { onSelectSquash, onSelectRebase } = renderSplit();
    screen.getByRole("button", { name: "More actions" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    // Opening by keyboard focuses the first item; act only once it has.
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Squash and merge" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSelectRebase).toHaveBeenCalledTimes(1);
    expect(onSelectSquash).not.toHaveBeenCalled();
  });

  it("does not run a disabled item", async () => {
    const onSelect = vi.fn();
    renderSplit({
      items: [{ value: "off", label: "Merge without waiting", disabled: true, onSelect }],
    });
    await userEvent.click(screen.getByRole("button", { name: "More actions" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Merge without waiting" }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("uses a translated trigger label", () => {
    renderSplit({ menuLabel: "Weitere Aktionen" });
    expect(screen.getByRole("button", { name: "Weitere Aktionen" })).toBeTruthy();
  });

  it("disables both halves", async () => {
    const { onClick } = renderSplit({ disabled: true });
    await userEvent.click(screen.getByRole("button", { name: "Merge pull request" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "More actions" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("renders the menu inside the container prop", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    renderSplit({ container: host });
    await userEvent.click(screen.getByRole("button", { name: "More actions" }));
    const menu = await screen.findByRole("menu");
    expect(host.contains(menu)).toBe(true);
    host.remove();
  });
});
