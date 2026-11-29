import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CodeBlock } from "./code-block.tsx";

function stubClipboard() {
  const writeText = vi.fn(async (_text: string) => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

describe("CodeBlock", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "clipboard");
  });

  it("copies the code text when the copy button is pressed", async () => {
    const writeText = stubClipboard();
    render(<CodeBlock title="a.ts">{"const a = 1;\nconst b = 2;\n"}</CodeBlock>);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("const a = 1;\nconst b = 2;");
  });

  it("copies the text of pre-tokenised lines", async () => {
    const writeText = stubClipboard();
    render(
      <CodeBlock>
        <>
          <b>const</b> a = 1;
        </>
        <>return a;</>
      </CodeBlock>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("const a = 1;\nreturn a;");
  });

  it("copies copyValue instead of the displayed code", async () => {
    const writeText = stubClipboard();
    render(<CodeBlock copyValue="pnpm add x">{"$ pnpm add x"}</CodeBlock>);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("pnpm add x");
  });

  it("has no copy button when copyable is false", () => {
    render(<CodeBlock copyable={false}>x</CodeBlock>);
    expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
  });

  it("numbers lines from startLine and highlights the chosen ones", () => {
    const { container } = render(
      <CodeBlock lineNumbers startLine={10} highlightLines={[11]}>
        {"a\nb\nc"}
      </CodeBlock>,
    );
    const numbers = Array.from(container.querySelectorAll(".jp-code-block__number")).map(
      (node) => node.textContent,
    );
    expect(numbers).toEqual(["10", "11", "12"]);
    const highlighted = container.querySelectorAll("[data-highlighted]");
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]?.textContent).toBe("11b");
  });

  it("toggles wrapping and exposes the state", async () => {
    const { container } = render(<CodeBlock wrapToggle>long line</CodeBlock>);
    const toggle = screen.getByRole("button", { name: "Wrap lines" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector("figure")?.hasAttribute("data-wrap")).toBe(true);
  });

  it("names the focusable scroll region after the title", () => {
    render(<CodeBlock title="config.ts">x</CodeBlock>);
    expect(screen.getByRole("region", { name: "config.ts" }).tabIndex).toBe(0);
  });
});
