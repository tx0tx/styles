import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { DashboardPage } from "./dashboard.recipe.tsx";

it("dashboard icons are decorative and Overview is current", () => {
  const { container } = render(<DashboardPage />);
  const icons = [...container.querySelectorAll("svg.lucide")];
  expect(icons).toHaveLength(6);
  for (const icon of icons) {
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("width")).toBe("1em");
  }
  expect(screen.getByRole("link", { name: "Overview" }).getAttribute("aria-current")).toBe("page");
});
