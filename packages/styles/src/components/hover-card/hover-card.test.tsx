import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../../../tools/axe.ts";
import * as examples from "./hover-card.examples.tsx";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.tsx";

const EXAMPLES = Object.entries(examples) as [string, ComponentType][];
// Examples keep their own open delays (HoverCard up to 600 ms), so allow longer than the default wait.
const OPEN_TIMEOUT_MS = 3000;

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

describe("HoverCard examples", () => {
  it.each(EXAMPLES)("example %s passes axe with its preview open", async (_name, Example) => {
    const user = userEvent.setup();
    render(<Example />);
    await user.hover(screen.getAllByRole("link")[0] as HTMLElement);
    await waitFor(() => expect(document.querySelector(".jp-hover-card")).not.toBeNull(), {
      timeout: OPEN_TIMEOUT_MS,
    });
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
