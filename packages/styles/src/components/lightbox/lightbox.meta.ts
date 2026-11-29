import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Lightbox",
  category: "media",
  description:
    "A full-screen viewer for a set of images, built on Dialog. Browse with buttons, arrow keys or swipe, read captions and zoom in. Open it from a GalleryGrid item or any button.",
  parts: ["Lightbox"],
  a11y: [
    "It is a modal dialog: focus moves in when it opens, is trapped, and returns to the element that opened it when it closes with Escape, the close button or a backdrop click.",
    "The dialog's name comes from `label` and is visually hidden; translate it. The current item's caption is the dialog description.",
    "ArrowLeft and ArrowRight move to the previous and next image (swapped in right-to-left layouts). Previous and next are real buttons too, for people who do not use arrow keys.",
    "At either end without `loop`, the button is marked `aria-disabled` rather than `disabled` so focus is not lost when you reach the last image.",
    'The counter ("2 of 8") is a polite live region, so navigation is announced. Build its text with `counterLabel`.',
    "Zoom is a toggle button with `aria-pressed`; zoomed images scroll and can be panned with the keyboard once focused. Zoom resets when you move to another image.",
    "Swipe uses pointer events and is only an extra: every swipe action has a button and a key. Swiping is off while zoomed so panning works.",
    "Each item's `alt` is the image's text alternative; supply real alt text, not the file name.",
  ],
  cssVars: {
    "--jp-lightbox-radius": "Corner radius of the viewer window. Defaults to --jp-radius-lg.",
    "--jp-lightbox-zoom":
      "Magnification of the zoomed image as a multiple of the stage width. Defaults to 2.",
  },
  usage: {
    do: [
      "Keep the open state and the index in your component so a GalleryGrid can open the right image.",
      "Pass `container` when the page lives inside a themed subtree.",
    ],
    dont: [
      "Don't use it for a single decorative image; link to the file or use Image.",
      "Don't leave `alt` empty on items; the viewer has no other name for the picture.",
    ],
  },
  related: ["GalleryGrid", "Carousel", "Dialog", "ThumbnailStrip"],
});
