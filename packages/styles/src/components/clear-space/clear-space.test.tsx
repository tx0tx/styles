import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClearSpace } from "./clear-space.tsx";

const SIZE_PROPERTY = "--jp-clear-space-size";
const RULE = "Keep half the mark's height clear on every side.";

function zoneOf(container: HTMLElement): HTMLElement | null {
  return container.querySelector<HTMLElement>(".jp-clear-space__zone");
}

describe("ClearSpace", () => {
  it("frames the artwork in a zone of the given size", () => {
    const { container } = render(
      <ClearSpace space="1.5rem">
        <svg aria-hidden="true" />
      </ClearSpace>,
    );
    expect(container.firstElementChild?.tagName).toBe("FIGURE");
    expect(zoneOf(container)?.style.getPropertyValue(SIZE_PROPERTY)).toBe("1.5rem");
    expect(
      container.querySelector(".jp-clear-space__zone > .jp-clear-space__artwork > svg"),
    ).not.toBeNull();
  });

  it("falls back to the token when no size is given", () => {
    const sized = render(
      <ClearSpace space="1.5rem">
        <svg aria-hidden="true" />
      </ClearSpace>,
    );
    expect(zoneOf(sized.container)?.style.getPropertyValue(SIZE_PROPERTY)).toBe("1.5rem");

    const absent = render(
      <ClearSpace>
        <svg aria-hidden="true" />
      </ClearSpace>,
    );
    const absentZone = zoneOf(absent.container);
    expect(absentZone).not.toBeNull();
    expect(absentZone?.style.getPropertyValue(SIZE_PROPERTY)).toBe("");

    const empty = render(
      <ClearSpace space="">
        <svg aria-hidden="true" />
      </ClearSpace>,
    );
    const emptyZone = zoneOf(empty.container);
    expect(emptyZone).not.toBeNull();
    expect(emptyZone?.style.getPropertyValue(SIZE_PROPERTY)).toBe("");
  });

  it("captions the rule only when given", () => {
    const captioned = render(
      <ClearSpace caption={RULE}>
        <svg aria-hidden="true" />
      </ClearSpace>,
    );
    expect(
      captioned.container.querySelector("figcaption.jp-clear-space__caption")?.textContent,
    ).toBe(RULE);

    const bare = render(
      <ClearSpace>
        <svg aria-hidden="true" />
      </ClearSpace>,
    );
    expect(bare.container.querySelector("figcaption")).toBeNull();
  });
});
