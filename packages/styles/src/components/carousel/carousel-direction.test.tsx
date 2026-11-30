import { DirectionProvider } from "@base-ui/react/direction-provider";
import { render } from "@testing-library/react";
import useEmblaCarousel from "embla-carousel-react";
import { describe, expect, it, vi } from "vitest";
import carouselMeta from "./carousel.meta.ts";
import { Carousel, CarouselContent, CarouselNext, CarouselSlide } from "./carousel.tsx";

vi.mock("embla-carousel-react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("embla-carousel-react")>();
  return { ...actual, default: vi.fn(actual.default) };
});

function Photos() {
  return (
    <Carousel aria-label="Photos">
      <CarouselContent>
        {["Ridge", "Valley", "Pass", "Lake"].map((title) => (
          <CarouselSlide key={title}>{title}</CarouselSlide>
        ))}
      </CarouselContent>
      <CarouselNext />
    </Carousel>
  );
}

describe("Carousel reading direction", () => {
  it("initialises Embla right-to-left inside an RTL DirectionProvider", () => {
    render(
      <DirectionProvider direction="rtl">
        <Photos />
      </DirectionProvider>,
    );
    expect(vi.mocked(useEmblaCarousel)).toHaveBeenLastCalledWith(
      expect.objectContaining({ direction: "rtl" }),
    );
  });

  it("initialises Embla left-to-right by default", () => {
    render(<Photos />);
    expect(vi.mocked(useEmblaCarousel)).toHaveBeenLastCalledWith(
      expect.objectContaining({ direction: "ltr" }),
    );
  });

  it("documents the reading direction in the a11y notes", () => {
    expect(carouselMeta.a11y).toContain(
      "Slides scroll in the reading direction supplied by Base UI's DirectionProvider; wrap right-to-left apps in it as well as setting `dir`.",
    );
  });
});
