import { render, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { LandingPage } from "./landing-page.recipe.tsx";

it("the landing page has one h1, h2 sections and one main", () => {
  const { container } = render(<LandingPage />);
  const h1s = container.querySelectorAll("h1");
  expect(h1s).toHaveLength(1);
  expect(h1s[0]?.textContent).toBe("Write it down once. Find it forever.");
  expect([...container.querySelectorAll("h2")].map((h) => h.textContent)).toEqual([
    "Why teams switch",
    "Pricing",
    "Questions",
    "Start writing today",
    "Product",
    "Company",
    "Legal",
  ]);
  const mains = container.querySelectorAll("main");
  expect(mains).toHaveLength(1);
  const main = mains[0] as HTMLElement;
  expect(main.contains(h1s[0] ?? null)).toBe(true);
  const questions = [...container.querySelectorAll("h2")].find(
    (h) => h.textContent === "Questions",
  );
  expect(main.contains(questions ?? null)).toBe(true);
  expect(main.querySelector("header")).toBeNull();
  expect(main.querySelector("footer")).toBeNull();
  expect(container.querySelector("header")).not.toBeNull();
  expect(container.querySelector("footer")).not.toBeNull();
});

it.each([
  ["Features", "#features"],
  ["Pricing", "#pricing"],
  ["Questions", "#faq"],
])("the landing page navigation link %s targets an element in the page", (name, target) => {
  const { container } = render(<LandingPage />);
  const header = container.querySelector("header") as HTMLElement;
  expect(within(header).getByRole("link", { name }).getAttribute("href")).toBe(target);
  expect(container.querySelector(target)).not.toBeNull();
});
