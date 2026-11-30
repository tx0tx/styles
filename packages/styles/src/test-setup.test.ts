import { describe, expect, it } from "vitest";

describe("test setup", () => {
  it("gives jsdom inert observers and scrollIntoView", () => {
    expect(typeof window.IntersectionObserver).toBe("function");
    expect(typeof window.ResizeObserver).toBe("function");
    expect(typeof Element.prototype.scrollIntoView).toBe("function");

    const target = document.createElement("div");
    const observer = new window.ResizeObserver(() => {});
    expect(observer.observe(target)).toBeUndefined();
    expect(observer.unobserve(target)).toBeUndefined();
    expect(observer.disconnect()).toBeUndefined();

    const intersection = new window.IntersectionObserver(() => {});
    expect(intersection.observe(target)).toBeUndefined();
    expect(intersection.unobserve(target)).toBeUndefined();
    expect(intersection.disconnect()).toBeUndefined();
    expect(intersection.takeRecords()).toEqual([]);
  });
});
