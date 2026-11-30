import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TypeSpecimen } from "./type-specimen.tsx";

const SAMPLE = "Software that stays out of your way.";

function renderDisplay(usage?: string) {
  return render(
    <TypeSpecimen
      kind="display"
      name="Inter Tight"
      token="font-display"
      sample={SAMPLE}
      {...(usage === undefined ? {} : { usage })}
    />,
  );
}

describe("TypeSpecimen", () => {
  it("sets the sample in the face's font token", () => {
    const { container } = renderDisplay();
    expect(container.querySelector("figure.jp-type-specimen")?.getAttribute("data-kind")).toBe(
      "display",
    );
    const sample = container.querySelector<HTMLElement>(".jp-type-specimen__sample");
    expect(sample?.textContent).toBe(SAMPLE);
    expect(sample?.style.getPropertyValue("--jp-type-specimen-font")).toBe(
      "var(--jp-font-display)",
    );
  });

  it("captions the role, name and token", () => {
    const { container } = renderDisplay();
    const caption = container.querySelector("figcaption");
    expect(caption?.querySelector(".jp-badge")?.textContent).toBe("display");
    expect(caption?.querySelector(".jp-type-specimen__name")?.textContent).toBe("Inter Tight");
    expect(caption?.querySelector("code")?.textContent).toBe("--jp-font-display");
  });

  it("omits usage when not given", () => {
    expect(renderDisplay().container.querySelector(".jp-type-specimen__usage")).toBeNull();
    const { container } = renderDisplay("Headlines and heroes.");
    expect(container.querySelector(".jp-type-specimen__usage")?.textContent).toBe(
      "Headlines and heroes.",
    );
  });
});
