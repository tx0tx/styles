import { useSyncExternalStore } from "react";

const ROUTE_PREFIX = "#/";
let lastPath = "/";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** In-page anchors such as `#main` share the hash with routes, so they leave the route unchanged. */
function currentPath(): string {
  const { hash } = window.location;
  if (hash.startsWith(ROUTE_PREFIX)) lastPath = hash.slice(1);
  else if (hash === "") lastPath = "/";
  return lastPath;
}

/** The current hash route, e.g. `/components/button`. Hash routing keeps the built site host-agnostic. */
export function useRoute(): string {
  return useSyncExternalStore(subscribe, currentPath, () => "/");
}

export function href(path: string): string {
  return `#${path}`;
}
