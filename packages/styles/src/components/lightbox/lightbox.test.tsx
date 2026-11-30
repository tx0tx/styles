import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../../../../tools/axe.ts";
import { Button } from "../button/button.tsx";
import { DialogTrigger } from "../dialog/dialog.tsx";
import { Controlled } from "./lightbox.examples.tsx";
import { Lightbox, type LightboxProps } from "./lightbox.tsx";

const ITEMS = [
  { src: "data:image/svg+xml,a", alt: "Ridge", caption: "Ridge at dawn" },
  { src: "data:image/svg+xml,b", alt: "Valley", caption: "Valley in cloud" },
  { src: "data:image/svg+xml,c", alt: "Lake" },
];

function Viewer(props: Partial<LightboxProps>) {
  return (
    <Lightbox items={ITEMS} {...props}>
      <DialogTrigger render={<Button />}>Open photos</DialogTrigger>
    </Lightbox>
  );
}

async function openViewer() {
  await userEvent.click(screen.getByRole("button", { name: "Open photos" }));
  const dialog = await screen.findByRole("dialog", { name: "Image viewer" });
  // Key presses go to the focused element, so wait until the dialog has taken focus.
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  return dialog;
}

const shownAlt = () => screen.getByRole("img").getAttribute("alt");

describe("Lightbox", () => {
  it("opens a labelled dialog showing the first image, counter and caption", async () => {
    render(<Viewer />);
    const dialog = await openViewer();
    expect(shownAlt()).toBe("Ridge");
    expect(dialog.textContent).toContain("1 of 3");
    expect(dialog.textContent).toContain("Ridge at dawn");
  });

  it("starts at defaultIndex", async () => {
    render(<Viewer defaultIndex={1} />);
    await openViewer();
    expect(shownAlt()).toBe("Valley");
  });

  it("moves with the arrow keys and updates the counter", async () => {
    render(<Viewer />);
    const dialog = await openViewer();
    await userEvent.keyboard("{ArrowRight}");
    expect(shownAlt()).toBe("Valley");
    expect(dialog.textContent).toContain("2 of 3");
    await userEvent.keyboard("{ArrowLeft}");
    expect(shownAlt()).toBe("Ridge");
  });

  it("moves with the next and previous buttons", async () => {
    render(<Viewer />);
    await openViewer();
    await userEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(shownAlt()).toBe("Valley");
    await userEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(shownAlt()).toBe("Ridge");
  });

  it("stops at the ends and keeps the button focusable when not looping", async () => {
    render(<Viewer />);
    await openViewer();
    const previous = screen.getByRole("button", { name: "Previous image" });
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    await userEvent.keyboard("{ArrowLeft}");
    expect(shownAlt()).toBe("Ridge");
  });

  it("wraps around when looping", async () => {
    render(<Viewer loop />);
    await openViewer();
    await userEvent.keyboard("{ArrowLeft}");
    expect(shownAlt()).toBe("Lake");
    await userEvent.keyboard("{ArrowRight}");
    expect(shownAlt()).toBe("Ridge");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Viewer />);
    await openViewer();
    await userEvent.keyboard("{Escape}");
    // Base UI unmounts after the exit animation, as a browser does once getAnimations exists.
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open photos" }));
  });

  it("reports open and index changes", async () => {
    const onOpenChange = vi.fn();
    const onIndexChange = vi.fn();
    render(<Viewer onOpenChange={onOpenChange} onIndexChange={onIndexChange} />);
    await openViewer();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard("{ArrowRight}");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it("toggles zoom and resets it when moving to another image", async () => {
    render(<Viewer />);
    await openViewer();
    const zoom = screen.getByRole("button", { name: "Zoom in" });
    await userEvent.click(zoom);
    const zoomOut = screen.getByRole("button", { name: "Zoom out" });
    expect(zoomOut.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByRole("button", { name: "Zoom in" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("goes to the next image on a swipe towards the start edge", async () => {
    render(<Viewer />);
    await openViewer();
    const stage = screen.getByRole("img").parentElement as HTMLElement;
    fireEvent.pointerDown(stage, { clientX: 300, pointerId: 1 });
    fireEvent.pointerUp(stage, { clientX: 120, pointerId: 1 });
    expect(shownAlt()).toBe("Valley");
  });

  it("goes back on a swipe towards the end edge", async () => {
    render(<Viewer defaultIndex={1} />);
    await openViewer();
    const stage = screen.getByRole("img").parentElement as HTMLElement;
    fireEvent.pointerDown(stage, { clientX: 100, pointerId: 1 });
    fireEvent.pointerUp(stage, { clientX: 260, pointerId: 1 });
    expect(shownAlt()).toBe("Ridge");
  });

  it("ignores a tap that barely moves", async () => {
    render(<Viewer />);
    await openViewer();
    const stage = screen.getByRole("img").parentElement as HTMLElement;
    fireEvent.pointerDown(stage, { clientX: 100, pointerId: 1 });
    fireEvent.pointerUp(stage, { clientX: 110, pointerId: 1 });
    expect(shownAlt()).toBe("Ridge");
  });

  it("uses translated labels", async () => {
    render(
      <Viewer
        label="Visor de imagenes"
        previousLabel="Anterior"
        nextLabel="Siguiente"
        closeLabel="Cerrar"
        zoomInLabel="Acercar"
        counterLabel={(position, total) => `${position} de ${total}`}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Open photos" }));
    const dialog = await screen.findByRole("dialog", { name: "Visor de imagenes" });
    for (const name of ["Anterior", "Siguiente", "Cerrar", "Acercar"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
    expect(dialog.textContent).toContain("1 de 3");
  });

  it("opens from outside and returns focus to the element that opened it", async () => {
    function FromGrid() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Tile
          </button>
          <Lightbox items={ITEMS} open={open} onOpenChange={setOpen} />
        </>
      );
    }
    render(<FromGrid />);
    await userEvent.click(screen.getByRole("button", { name: "Tile" }));
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Tile" }));
  });

  it("renders into the given container", async () => {
    const container = document.body.appendChild(document.createElement("div"));
    render(<Viewer container={container} />);
    await openViewer();
    expect(container.querySelector("[role=dialog]")).not.toBeNull();
  });
});

describe("Lightbox examples", () => {
  it("the Controlled example passes axe with the viewer open", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Open at photo 3" }));
    await screen.findByRole("dialog");
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
