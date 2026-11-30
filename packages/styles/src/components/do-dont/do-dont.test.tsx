import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DoDont } from "./do-dont.tsx";

describe("DoDont", () => {
  it("tags right-way guidance as Do with an icon", () => {
    const { container } = render(<DoDont kind="do">Saved.</DoDont>);
    expect(container.firstElementChild?.getAttribute("data-kind")).toBe("do");
    expect(container.querySelector(".jp-do-dont__tag")?.textContent).toBe("Do");
    expect(container.querySelector(".jp-do-dont__tag svg")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(container.querySelector(".jp-do-dont__body")?.textContent).toBe("Saved.");
  });

  it("labels wrong-way guidance and accepts a translated label", () => {
    const plain = render(<DoDont kind="dont">x</DoDont>);
    expect(plain.container.querySelector(".jp-do-dont__tag")?.textContent).toBe("Don't");
    const translated = render(
      <DoDont kind="dont" label="Avoid">
        x
      </DoDont>,
    );
    expect(translated.container.querySelector(".jp-do-dont__tag")?.textContent).toBe("Avoid");
  });

  it("shows a visual example only when given", () => {
    const without = render(<DoDont kind="do">x</DoDont>);
    expect(without.container.querySelector(".jp-do-dont__example")).toBeNull();
    const { container } = render(
      <DoDont kind="do" example={<span>sample</span>}>
        x
      </DoDont>,
    );
    const example = container.querySelector(".jp-do-dont__example");
    expect(example).not.toBeNull();
    expect(example?.textContent).toBe("sample");
    expect(
      (example?.compareDocumentPosition(container.querySelector(".jp-do-dont__tag") as Element) ??
        0) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
