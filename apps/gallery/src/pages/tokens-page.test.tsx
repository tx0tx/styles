import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import tokenData from "../../../../packages/styles/src/tokens/tokens.generated.json" with {
  type: "json",
};
import { TokensPage } from "./tokens-page.tsx";

const total = tokenData.length;

describe("TokensPage", () => {
  it("starts filtered by the initial query", () => {
    const n = tokenData.filter(
      (token) =>
        token.name.includes("color-bg") ||
        token.group.includes("color-bg") ||
        token.description.toLowerCase().includes("color-bg"),
    ).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(total);
    render(<TokensPage initialQuery="color-bg" />);
    expect(screen.getByLabelText("Filter tokens")).toHaveValue("color-bg");
    expect(screen.getByRole("status")).toHaveTextContent(`${n} of ${total} tokens`);
  });

  it.each([
    ["no prop", <TokensPage key="none" />],
    ["an empty query", <TokensPage key="empty" initialQuery="" />],
  ])("starts unfiltered with %s", (_case, page) => {
    render(page);
    expect(screen.getByLabelText("Filter tokens")).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent(`${total} of ${total} tokens`);
  });
});
