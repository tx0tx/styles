import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TagInput } from "./tag-input.tsx";

function setup(props: Partial<React.ComponentProps<typeof TagInput>> = {}) {
  const onValueChange = vi.fn();
  render(<TagInput aria-label="Tags" onValueChange={onValueChange} {...props} />);
  return { input: screen.getByRole("textbox", { name: "Tags" }), onValueChange };
}

describe("TagInput", () => {
  it("adds a tag on Enter and clears the input", async () => {
    const { input, onValueChange } = setup();
    await userEvent.type(input, "alpha{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(["alpha"]);
    expect(input).toHaveValue("");
  });

  it("adds a tag on comma without typing the comma", async () => {
    const { input, onValueChange } = setup();
    await userEvent.type(input, "alpha,");
    expect(onValueChange).toHaveBeenCalledWith(["alpha"]);
    expect(input).toHaveValue("");
  });

  it("removes the last tag on Backspace in an empty input", async () => {
    const { input, onValueChange } = setup({ defaultValue: ["a", "b"] });
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenCalledWith(["a"]);
  });

  it("keeps the tags when Backspace edits typed text", async () => {
    const { input, onValueChange } = setup({ defaultValue: ["a"] });
    await userEvent.type(input, "xy{Backspace}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("x");
  });

  it("splits pasted text into several tags", async () => {
    const { input, onValueChange } = setup();
    await userEvent.click(input);
    await userEvent.paste("one, two\nthree");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(["one", "two", "three"]);
  });

  it("rejects a duplicate and keeps the typed text", async () => {
    const onReject = vi.fn();
    const { input, onValueChange } = setup({ defaultValue: ["alpha"], onReject });
    await userEvent.type(input, "alpha{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith("alpha", "duplicate");
    expect(input).toHaveValue("alpha");
  });

  it("allows duplicates when asked", async () => {
    const { input, onValueChange } = setup({ defaultValue: ["alpha"], allowDuplicates: true });
    await userEvent.type(input, "alpha{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(["alpha", "alpha"]);
  });

  it("rejects tags past the maximum", async () => {
    const onReject = vi.fn();
    const { input, onValueChange } = setup({ defaultValue: ["a", "b"], maxTags: 2, onReject });
    await userEvent.type(input, "c{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith("c", "max");
  });

  it("rejects a tag that fails validation", async () => {
    const onReject = vi.fn();
    const { input, onValueChange } = setup({ validate: (tag) => tag.includes("@"), onReject });
    await userEvent.type(input, "nope{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith("nope", "invalid");
  });

  it("removes a tag from the keyboard with its remove button", async () => {
    const { input, onValueChange } = setup({ defaultValue: ["a", "b"] });
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Remove a" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(["b"]);
    expect(input).toHaveFocus();
  });
});
