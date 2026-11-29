import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "../avatar/avatar.tsx";
import { AvatarGroup } from "./avatar-group.tsx";

const NAMES = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Margaret Hamilton",
  "Linus Torvalds",
];

function renderGroup(max: number, overflowLabel?: (count: number) => string) {
  return render(
    <AvatarGroup aria-label="Team" max={max} {...(overflowLabel ? { overflowLabel } : {})}>
      {NAMES.map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>,
  );
}

describe("AvatarGroup", () => {
  it("shows only max avatars and a +N counter for the rest", () => {
    renderGroup(3);
    expect(screen.queryByRole("img", { name: "Margaret Hamilton" })).toBeNull();
    expect(screen.getByRole("img", { name: "Alan Turing" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "2 more" }).textContent).toBe("+2");
  });

  it("omits the counter when everyone fits", () => {
    renderGroup(5);
    expect(screen.queryByRole("img", { name: /more/ })).toBeNull();
  });

  it("uses the translated overflow label", () => {
    renderGroup(4, (count) => `${count} weitere`);
    expect(screen.getByRole("img", { name: "1 weitere" })).toBeTruthy();
  });

  it("is a labelled group", () => {
    renderGroup(2);
    expect(screen.getByRole("group", { name: "Team" })).toBeTruthy();
  });
});
