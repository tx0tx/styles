declare module "virtual:jp-manifest" {
  import type { Manifest } from "@jplimack/styles";

  const manifest: Manifest;
  export default manifest;
}

declare module "virtual:jp-brand" {
  import type { Brand } from "@jplimack/styles/brand";

  const brand: Brand;
  export default brand;
}
