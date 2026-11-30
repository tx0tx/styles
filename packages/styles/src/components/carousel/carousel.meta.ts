import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Carousel",
  category: "media",
  description:
    "A row of slides moved with previous/next buttons, dots, arrow keys or a swipe, built on Embla. Supports looping, several slides per view and an optional, pausable autoplay.",
  parts: [
    "Carousel",
    "CarouselContent",
    "CarouselSlide",
    "CarouselPrevious",
    "CarouselNext",
    "CarouselDots",
  ],
  a11y: [
    'Follows the WAI-ARIA carousel pattern: the root is a region with `aria-roledescription="carousel"` and each slide is a group with `aria-roledescription="slide"` named "N of M". Give the carousel an `aria-label`, and translate `roleDescription`, `slideRoleDescription` and `slideLabel`.',
    "ArrowLeft and ArrowRight move between slides while focus is inside the carousel (swapped in right-to-left layouts). Previous and Next are real buttons; at the ends of a non-looping carousel they are `aria-disabled` rather than `disabled`, so focus is not lost.",
    "Slides scroll in the reading direction supplied by Base UI's DirectionProvider; wrap right-to-left apps in it as well as setting `dir`.",
    "Autoplay is off by default. When enabled, a pause button appears before the slides; the slides also stop while the pointer is over the carousel or focus is inside it, and autoplay does not run, and the button is not shown, when the user prefers reduced motion.",
    'While slides are advancing by themselves the track is `aria-live="off"`; otherwise it is `polite` so manual changes are announced.',
    'CarouselDots is a group of buttons named "Go to slide N of M" with `aria-current` on the active one. Translate `label` and `dotLabel`.',
    "Slides beyond the visible ones stay in the DOM and the tab order; Embla scrolls a slide into view when something inside it receives focus.",
  ],
  cssVars: {
    "--jp-carousel-gap": "Space between slides. Defaults to --jp-space-4.",
    "--jp-carousel-radius": "Corner radius of the viewport. Defaults to --jp-radius-md.",
    "--jp-carousel-slides": "Slides visible at once. Set by the `slidesPerView` prop.",
  },
  usage: {
    do: [
      "Label the carousel with `aria-label` and keep each slide's content self-contained.",
      "Use CarouselDots or a ThumbnailStrip so people can see how many slides there are.",
      "Leave autoplay off unless the content is decorative or time-based.",
    ],
    dont: [
      "Don't hide essential content in slides after the first; many people never advance.",
      "Don't turn on autoplay without keeping the pause button.",
      "Don't wrap slides in extra elements; CarouselSlide must be a direct child of CarouselContent.",
    ],
  },
  related: ["Lightbox", "ThumbnailStrip", "GalleryGrid", "Image"],
});
