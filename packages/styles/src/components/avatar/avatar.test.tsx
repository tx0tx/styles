import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "./avatar.tsx";

describe("Avatar", () => {
  it("shows the first and last initials when there is no image", () => {
    render(<Avatar name="Grace Brewster Hopper" />);
    expect(screen.getByRole("img", { name: "Grace Brewster Hopper" }).textContent).toBe("GH");
  });

  it("shows one initial for a single-word name", () => {
    render(<Avatar name="linus" />);
    expect(screen.getByRole("img", { name: "linus" }).textContent).toBe("L");
  });

  it("falls back to initials while the image has not loaded", () => {
    render(<Avatar name="Ada Lovelace" src="https://example.test/ada.png" />);
    expect(screen.getByRole("img", { name: "Ada Lovelace" }).textContent).toBe("AL");
  });

  it("uses the custom fallback instead of initials", () => {
    render(<Avatar name="Build bot" fallback="BOT" />);
    expect(screen.getByRole("img", { name: "Build bot" }).textContent).toBe("BOT");
  });

  it("gives the same name the same fallback tone every time", () => {
    const { container } = render(
      <>
        <Avatar name="Alan Turing" />
        <Avatar name="Alan Turing" />
      </>,
    );
    const [first, second] = Array.from(container.querySelectorAll(".jp-avatar"));
    expect(first?.getAttribute("data-tone")).toBe(second?.getAttribute("data-tone"));
  });

  it("reads the status label after the name", () => {
    render(<Avatar name="Radia Perlman" status={{ tone: "success", label: "Online" }} />);
    expect(screen.getByText("Online")).toBeTruthy();
  });
});
