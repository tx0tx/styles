import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.tsx";

function Fixture() {
  return (
    <HoverCard>
      <HoverCardTrigger href="https://example.com/people/maria" delay={0}>
        @mchen
      </HoverCardTrigger>
      <HoverCardContent>Maria Chen, staff engineer</HoverCardContent>
    </HoverCard>
  );
}

describe("HoverCard", () => {
  it("shows the preview when the link is hovered", async () => {
    render(<Fixture />);
    await userEvent.hover(screen.getByRole("link", { name: "@mchen" }));
    expect(await screen.findByText("Maria Chen, staff engineer")).toBeInTheDocument();
  });

  it("hides the preview on Escape", async () => {
    render(<Fixture />);
    await userEvent.hover(screen.getByRole("link", { name: "@mchen" }));
    await screen.findByText("Maria Chen, staff engineer");
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByText("Maria Chen, staff engineer")).not.toBeInTheDocument(),
    );
  });
});
