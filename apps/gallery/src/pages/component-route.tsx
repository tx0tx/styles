import manifest from "virtual:jp-manifest";
import { ComponentPage } from "./component-page.tsx";

/** Looks the component up in the full manifest, which loads with this chunk. */
export function ComponentRoute({ slug, previewWidth }: { slug: string; previewWidth: string }) {
  const component = manifest.components.find((candidate) => candidate.slug === slug);
  return component ? (
    <ComponentPage key={slug} component={component} previewWidth={previewWidth} />
  ) : null;
}
