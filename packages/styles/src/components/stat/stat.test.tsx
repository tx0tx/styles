import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatDelta } from "./stat.tsx";

function sentiment(container: HTMLElement) {
  return container.querySelector(".jp-stat__delta")?.getAttribute("data-sentiment");
}

describe("StatDelta", () => {
  it("reads an increase in words as well as showing an arrow", () => {
    render(<StatDelta direction="up">12%</StatDelta>);
    expect(screen.getByText(/Increased by/)).toBeTruthy();
  });

  it("treats a rise as good by default", () => {
    const { container } = render(<StatDelta direction="up">12%</StatDelta>);
    expect(sentiment(container)).toBe("good");
  });

  it("treats a fall as good when positiveIsGood is false", () => {
    const { container } = render(
      <StatDelta direction="down" positiveIsGood={false}>
        8%
      </StatDelta>,
    );
    expect(sentiment(container)).toBe("good");
  });

  it("treats a rise as bad when positiveIsGood is false", () => {
    const { container } = render(
      <StatDelta direction="up" positiveIsGood={false}>
        8%
      </StatDelta>,
    );
    expect(sentiment(container)).toBe("bad");
  });

  it("stays neutral when nothing changed", () => {
    const { container } = render(<StatDelta direction="neutral">0%</StatDelta>);
    expect(sentiment(container)).toBe("neutral");
  });

  it("uses translated direction text", () => {
    render(
      <StatDelta direction="up" labels={{ up: "Gestiegen um" }}>
        4 %
      </StatDelta>,
    );
    expect(screen.getByText(/Gestiegen um/)).toBeTruthy();
  });
});
