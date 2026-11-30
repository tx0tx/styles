import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandSection } from "./brand-section.tsx";

describe("BrandSection", () => {
  it("labels the section with its heading", () => {
    render(
      <BrandSection id="clear-space" title="Clear space">
        <p>Body</p>
      </BrandSection>,
    );
    const region = screen.getByRole("region", { name: "Clear space" });
    expect(region.tagName).toBe("SECTION");
    expect(region.firstElementChild?.tagName).toBe("H2");
    expect(region.firstElementChild?.id).toBe("clear-space");
    expect(region.querySelector(".jp-brand-section__body")?.textContent).toBe("Body");
  });

  it("renders the heading at the requested level", () => {
    const { container } = render(
      <BrandSection id="clear-space" title="Clear space" level={3}>
        <p>Body</p>
      </BrandSection>,
    );
    expect(container.querySelector("h3")?.textContent).toBe("Clear space");
    expect(container.querySelector("h2")).toBeNull();
  });

  it("shows the description only when given", () => {
    const { container, rerender } = render(
      <BrandSection
        id="clear-space"
        title="Clear space"
        description="Values follow the theme editor."
      >
        <p>Body</p>
      </BrandSection>,
    );
    const description = container.querySelector(".jp-brand-section__description");
    expect(description?.textContent).toBe("Values follow the theme editor.");
    expect(description?.previousElementSibling?.tagName).toBe("H2");

    rerender(
      <BrandSection id="clear-space" title="Clear space">
        <p>Body</p>
      </BrandSection>,
    );
    expect(container.querySelector(".jp-brand-section__description")).toBeNull();
  });
});
