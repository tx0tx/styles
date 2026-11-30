/** The arrow key as seen in left-to-right terms: ArrowLeft and ArrowRight swap inside a right-to-left layout. */
export function readingArrowKey(key: string, element: Element): string {
  if (getComputedStyle(element).direction !== "rtl") return key;
  if (key === "ArrowLeft") return "ArrowRight";
  if (key === "ArrowRight") return "ArrowLeft";
  return key;
}
