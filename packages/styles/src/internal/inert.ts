import { version } from "react";

const FIRST_BOOLEAN_INERT_MAJOR = 19;

/**
 * Spread onto an element to make it inert. React 19 treats `inert` as a boolean attribute, where
 * "" would mean false; React 18 does not know the attribute, so it only reaches the DOM as a
 * string. The type is loose because React 18's DOM types have no `inert` prop at all.
 */
export const INERT_ATTRIBUTE: Readonly<Record<string, unknown>> =
  Number.parseInt(version, 10) >= FIRST_BOOLEAN_INERT_MAJOR ? { inert: true } : { inert: "" };
