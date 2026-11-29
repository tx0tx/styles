import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Marquee } from "./marquee.tsx";

function renderMarquee() {
  return render(
    <Marquee aria-label="Customers">
      <a href="#northwind">Northwind</a>
      <a href="#lumen">Lumen</a>
    </Marquee>,
  );
}

describe("Marquee", () => {
  it("hides the duplicated copy from assistive technology", () => {
    const { container } = renderMarquee();
    const duplicate = container.querySelector("[data-duplicate]");
    expect(duplicate).toHaveAttribute("aria-hidden", "true");
    expect(duplicate).toHaveAttribute("inert");
  });

  it("exposes each item once to assistive technology", () => {
    renderMarquee();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("keeps the duplicate's links out of the accessible tree", () => {
    const { container } = renderMarquee();
    const duplicate = container.querySelector<HTMLElement>("[data-duplicate]");
    expect(within(duplicate as HTMLElement).queryAllByRole("link")).toHaveLength(0);
    expect(within(duplicate as HTMLElement).getAllByRole("link", { hidden: true })).toHaveLength(2);
  });

  it("is a group named by aria-label", () => {
    renderMarquee();
    expect(screen.getByRole("group", { name: "Customers" })).toBeTruthy();
  });

  it("maps direction and speed to data attributes", () => {
    const { container } = render(
      <Marquee direction="right" speed="fast">
        <span>One</span>
      </Marquee>,
    );
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-direction", "right");
    expect(root).toHaveAttribute("data-speed", "fast");
  });
});
