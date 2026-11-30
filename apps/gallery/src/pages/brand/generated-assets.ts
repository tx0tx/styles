import type { GeneratedAssets } from "./downloads-page.tsx";

const index = import.meta.glob<GeneratedAssets>("../../../brand-assets/index.json", {
  eager: true,
  import: "default",
});
const files = import.meta.glob<string>("../../../brand-assets/*.{png,ico,svg,zip}", {
  eager: true,
  query: "?url&no-inline",
  import: "default",
});

export const GENERATED_ASSETS: GeneratedAssets | undefined = Object.values(index)[0];
export const GENERATED_URLS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1), url]),
);
