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
});
