import { describe, expect, it } from "vitest";
import { routeQuery } from "./route-query.ts";

describe("routeQuery", () => {
  it("reads one query parameter from a route", () => {
    expect(routeQuery("/foundations/tokens?q=radius", "q")).toBe("radius");
    expect(routeQuery("/foundations/tokens", "q")).toBe("");
    expect(routeQuery("/foundations/tokens?x=1", "q")).toBe("");
    expect(routeQuery("/foundations/tokens?q=a&q=b", "q")).toBe("a");
  });
});
