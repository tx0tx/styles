import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  DirectionProvider,
  type DirectionProviderProps,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  type TextDirection,
} from "./index.ts";

function Fixture() {
  const direction: TextDirection = "rtl";
  const props: DirectionProviderProps = { direction };
  return (
    <DirectionProvider {...props}>
      <Drawer side="start">
        <DrawerTrigger>Open filters</DrawerTrigger>
        <DrawerContent closeLabel="Dismiss">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow the list.</DrawerDescription>
        </DrawerContent>
      </Drawer>
    </DirectionProvider>
  );
}

describe("DirectionProvider", () => {
  it("follows the reading direction from the library's DirectionProvider", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "right");
  });
});
