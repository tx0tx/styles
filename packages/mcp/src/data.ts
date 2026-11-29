import type { BrandData, Manifest, TokenRecord } from "@jplimack/styles";

/** Everything the server knows. Injected so tests can run against fixtures. */
export interface StylesData {
  manifest: Manifest;
  tokens: TokenRecord[];
  brand: BrandData;
}
