import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselNext,
  CarouselPrevious,
  type CarouselProps,
  CarouselSlide,
} from "./carousel.tsx";

const SLIDE_WIDTH = 300;

function slideIndex(element: HTMLElement): number {
  const slides = element.parentElement?.querySelectorAll(".jp-carousel__slide") ?? [];
  return Array.from(slides).indexOf(element);
}

function stubOffset(property: "offsetWidth" | "offsetHeight" | "offsetLeft" | "offsetTop") {
  vi.spyOn(HTMLElement.prototype, property, "get").mockImplementation(function (this: HTMLElement) {
    if (property === "offsetLeft") return Math.max(slideIndex(this), 0) * SLIDE_WIDTH;
    if (property === "offsetTop") return 0;
    if (property === "offsetHeight") return SLIDE_WIDTH;
    return SLIDE_WIDTH;
  });
}

// Embla measures slides with offset* properties, which jsdom reports as 0. These spies give it a
// 300px track (a flex container, so as wide as the viewport) holding four 300px slides that
// overflow it.
beforeEach(() => {
  stubOffset("offsetWidth");
  stubOffset("offsetHeight");
  stubOffset("offsetLeft");
  stubOffset("offsetTop");
});

afterEach(() => vi.unstubAllGlobals());

const TITLES = ["Ridge", "Valley", "Pass", "Lake"];

function Gallery(props: CarouselProps) {
  return (
    <Carousel aria-label="Photos" {...props}>
      <CarouselContent>
        {TITLES.map((title) => (
          <CarouselSlide key={title}>{title}</CarouselSlide>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  );
}

function current() {
  return screen
    .getAllByRole("button", { name: /Go to slide/ })
    .findIndex((dot) => dot.getAttribute("aria-current") === "true");
}

describe("Carousel", () => {
  it("is a labelled carousel region of numbered slides", () => {
    render(<Gallery />);
    const region = screen.getByRole("region", { name: "Photos" });
    expect(region.getAttribute("aria-roledescription")).toBe("carousel");
    const slides = screen.getAllByRole("group", { name: /of 4$/ });
    expect(slides.map((slide) => slide.getAttribute("aria-label"))).toEqual([
      "1 of 4",
      "2 of 4",
      "3 of 4",
      "4 of 4",
    ]);
    expect(slides[0]?.getAttribute("aria-roledescription")).toBe("slide");
  });

  it("uses translated labels", () => {
    render(
      <Gallery
        roleDescription="carrusel"
        slideRoleDescription="diapositiva"
        slideLabel={(position, total) => `${position} de ${total}`}
      />,
    );
    expect(screen.getByRole("region").getAttribute("aria-roledescription")).toBe("carrusel");
    expect(screen.getByRole("group", { name: "2 de 4" })).toBeTruthy();
  });

  it("moves to the next and previous slide with the buttons", async () => {
    render(<Gallery />);
    expect(current()).toBe(0);
    await userEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(current()).toBe(1);
    await userEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(current()).toBe(0);
  });

  it("renders every slide and stays put without observers", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Gallery />);
    expect(screen.getAllByRole("button", { name: /Go to slide/ })).toHaveLength(4);
    await userEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(current()).toBe(0);
  });

  it("moves with the arrow keys while focus is inside", async () => {
    render(<Gallery />);
    screen.getByRole("button", { name: "Next slide" }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(current()).toBe(2);
    await userEvent.keyboard("{ArrowLeft}");
    expect(current()).toBe(1);
  });

  it("jumps to a slide from its dot", async () => {
    render(<Gallery />);
    await userEvent.click(screen.getByRole("button", { name: "Go to slide 3 of 4" }));
    expect(current()).toBe(2);
  });

  it("marks previous as aria-disabled at the start without removing it from the tab order", () => {
    render(<Gallery />);
    const previous = screen.getByRole("button", { name: "Previous slide" });
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    expect((previous as HTMLButtonElement).disabled).toBe(false);
  });

  it("wraps from the last slide to the first when looping", async () => {
    render(<Gallery loop defaultValue={3} />);
    expect(current()).toBe(3);
    await userEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(current()).toBe(0);
  });

  it("reports index changes and follows a controlled value", async () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState(0);
      return (
        <Gallery
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
        />
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    expect(current()).toBe(1);
  });

  it("shows no pause button while autoplay is off", () => {
    render(<Gallery />);
    expect(screen.queryByRole("button", { name: /slide show/ })).toBeNull();
  });

  it("offers a pause button when autoplay is on and toggles it", async () => {
    render(<Gallery autoplay />);
    const pause = screen.getByRole("button", { name: "Pause slide show" });
    await userEvent.click(pause);
    expect(screen.getByRole("button", { name: "Start slide show" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Start slide show" }));
    expect(screen.getByRole("button", { name: "Pause slide show" })).toBeTruthy();
  });

  it("stops announcing slide changes while autoplay is running", () => {
    const { container } = render(<Gallery autoplay />);
    expect(container.querySelector(".jp-carousel__content")?.getAttribute("aria-live")).toBe("off");
  });

  it("announces slide changes politely once the user pauses autoplay", async () => {
    const { container } = render(<Gallery autoplay />);
    await userEvent.click(screen.getByRole("button", { name: "Pause slide show" }));
    expect(container.querySelector(".jp-carousel__content")?.getAttribute("aria-live")).toBe(
      "polite",
    );
  });

  it("does not run or offer autoplay when the user prefers reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        ({
          matches: query.includes("prefers-reduced-motion"),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    render(<Gallery autoplay />);
    expect(screen.queryByRole("button", { name: /slide show/ })).toBeNull();
  });
});
