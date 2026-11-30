import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

// jsdom has no matchMedia; tests that need a dark system preference replace this stub.
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

// jsdom implements none of these. Components that measure layout get inert stand-ins so they
// mount as in a browser; tests that need an observer to report something stub their own.
class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
if (!window.IntersectionObserver)
  window.IntersectionObserver = InertObserver as unknown as typeof IntersectionObserver;
if (!window.ResizeObserver)
  window.ResizeObserver = InertObserver as unknown as typeof ResizeObserver;
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
// Base UI's ScrollArea asks for running animations once a ResizeObserver exists; jsdom has none.
if (!Element.prototype.getAnimations) Element.prototype.getAnimations = () => [];
