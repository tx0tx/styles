import manifest from "virtual:jp-manifest";
import type { TextDirection } from "@jplimack/styles";
import { ComponentPage } from "./component-page.tsx";

/** Looks the component up in the full manifest, which loads with this chunk. */
export function ComponentRoute({
  slug,
  previewWidth,
  direction,
}: {
  slug: string;
  previewWidth: string;
  direction: TextDirection;
}) {
  const component = manifest.components.find((candidate) => candidate.slug === slug);
  return component ? (
    <ComponentPage
      key={slug}
      component={component}
      previewWidth={previewWidth}
      direction={direction}
    />
  ) : null;
}
