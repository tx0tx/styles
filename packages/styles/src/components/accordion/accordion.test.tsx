import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion.tsx";

function renderAccordion(props: Parameters<typeof Accordion>[0] = {}, headingLevel?: 2 | 4) {
  return render(
    <Accordion {...props}>
      {["one", "two", "three"].map((value) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger {...(headingLevel ? { headingLevel } : {})}>
            Item {value}
          </AccordionTrigger>
          <AccordionContent>Content {value}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>,
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });

describe("Accordion", () => {
  it("closes the open item when another opens in single mode", async () => {
    renderAccordion({ defaultValue: ["one"] });
    expect(trigger("Item one").getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(trigger("Item two"));
    expect(trigger("Item two").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("Item one").getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps several items open in multiple mode", async () => {
    renderAccordion({ multiple: true });
    await userEvent.click(trigger("Item one"));
    await userEvent.click(trigger("Item two"));
    expect(trigger("Item one").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("Item two").getAttribute("aria-expanded")).toBe("true");
  });

  it("toggles with the keyboard", async () => {
    renderAccordion();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(trigger("Item one").getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard(" ");
    expect(trigger("Item one").getAttribute("aria-expanded")).toBe("false");
  });

  it("reports the open values through onValueChange", async () => {
    const onValueChange = vi.fn();
    renderAccordion({ onValueChange });
    await userEvent.click(trigger("Item three"));
    expect(onValueChange).toHaveBeenCalledWith(["three"]);
  });

  it("does not open a disabled accordion", async () => {
    renderAccordion({ disabled: true });
    await userEvent.click(trigger("Item one"));
    expect(trigger("Item one").getAttribute("aria-expanded")).toBe("false");
  });

  it("wraps each trigger in a heading of the chosen level", () => {
    renderAccordion({}, 4);
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(3);
  });
});
