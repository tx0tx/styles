import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.tsx";

function Fixture() {
  return (
    <Tooltip>
      <TooltipTrigger aria-label="Archive">A</TooltipTrigger>
      <TooltipContent>Archive conversation</TooltipContent>
    </Tooltip>
  );
}

describe("Tooltip", () => {
  it("appears when the trigger receives keyboard focus", async () => {
    render(<Fixture />);
    await userEvent.tab();
    expect(await screen.findByText("Archive conversation")).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    render(<Fixture />);
    await userEvent.tab();
    await screen.findByText("Archive conversation");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Archive conversation")).not.toBeInTheDocument());
  });
  it("describes its trigger with the tooltip text while open", async () => {
    render(<Fixture />);
    await userEvent.tab();
    await screen.findByText("Archive conversation");
    const trigger = screen.getByRole("button", { name: "Archive" });
    expect(trigger).toHaveAccessibleDescription("Archive conversation");
  });

  it("describes its trigger only while the tooltip is shown", async () => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Archive" });
    expect(trigger.getAttribute("aria-describedby")).toBeNull();
    await userEvent.tab();
    const popup = await screen.findByText("Archive conversation");
    expect(popup.id).not.toBe("");
    expect(trigger.getAttribute("aria-describedby")).toBe(popup.id);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Archive conversation")).not.toBeInTheDocument());
    expect(trigger.getAttribute("aria-describedby")).toBeNull();
  });

  it("keeps the trigger's own description and adds the tooltip's", async () => {
    render(
      <>
        <p id="archive-hint">Archived items stay searchable.</p>
        <Tooltip>
          <TooltipTrigger aria-label="Archive" aria-describedby="archive-hint">
            A
          </TooltipTrigger>
          <TooltipContent>Archive conversation</TooltipContent>
        </Tooltip>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Archive" });
    await userEvent.tab();
    const popup = await screen.findByText("Archive conversation");
    expect(trigger.getAttribute("aria-describedby")).toBe(`archive-hint ${popup.id}`);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Archive conversation")).not.toBeInTheDocument());
    expect(trigger.getAttribute("aria-describedby")).toBe("archive-hint");
  });

  it("links a TooltipContent that has its own id", async () => {
    render(
      <Tooltip>
        <TooltipTrigger aria-label="Archive">A</TooltipTrigger>
        <TooltipContent id="archive-tip">Archive conversation</TooltipContent>
      </Tooltip>,
    );
    await userEvent.tab();
    const popup = await screen.findByText("Archive conversation");
    expect(popup).toHaveAttribute("id", "archive-tip");
    expect(screen.getByRole("button", { name: "Archive" })).toHaveAttribute(
      "aria-describedby",
      "archive-tip",
    );
  });

  it("gives the open tooltip the tooltip role", async () => {
    render(<Fixture />);
    await userEvent.tab();
    await screen.findByText("Archive conversation");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Archive conversation");
  });
});
