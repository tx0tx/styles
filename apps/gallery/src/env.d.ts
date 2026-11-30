declare module "virtual:jp-manifest" {
  import type { Manifest } from "@tx0tx/styles";

  const manifest: Manifest;
  export default manifest;
}

declare module "virtual:jp-manifest-index" {
  // An ambient module cannot import a relative path; an import type can.
  const index: import("./manifest-index.ts").ManifestIndex;
  export default index;
}

declare module "virtual:jp-brand" {
  import type { Brand } from "@tx0tx/styles/brand";

  const brand: Brand;
  export default brand;
}

declare module "virtual:jp-theme" {
  export const className: string | undefined;
}
