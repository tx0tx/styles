import { AssetDownload, BrandSection } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { exportPalette, logoSvg } from "../../logo-svg.ts";
import { href } from "../../router.ts";
import { useHueOverrides } from "../../theme-state.tsx";
import { PageHeader } from "../../ui.tsx";
import { GENERATED_ASSETS, GENERATED_URLS } from "./generated-assets.ts";

/** The shape of `apps/gallery/brand-assets/index.json`, written by `make brand-assets`. */
export interface GeneratedAssets {
  brand: string;
  files: GeneratedAsset[];
}

export interface GeneratedAsset {
  file: string;
  label: string;
  format: string;
  width?: number;
  height?: number;
  bytes: number;
}

const SCHEMES = ["light", "dark"] as const;
const BYTES_PER_KB = 1000;

function detailOf(record: GeneratedAsset): string {
  return [
    record.width && record.height ? `${record.width} × ${record.height}` : undefined,
    `${Math.max(1, Math.round(record.bytes / BYTES_PER_KB))} kB`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function BrandDownloadsPage({
  brand,
  assets,
  urls,
}: {
  brand: Brand;
  assets: GeneratedAssets | undefined;
  urls: Record<string, string>;
}) {
  const hues = useHueOverrides();
  const slug = brand.name.toLowerCase();
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Downloads"
        lead="Every file is generated from the brand config. Regenerate with make brand-assets."
      />
      <BrandSection id="downloads-logos" title="Logos">
        <div className="g-grid-2">
          {brand.logos.flatMap((logo) =>
            SCHEMES.map((scheme) => (
              <AssetDownload
                key={`${logo.variant}-${scheme}`}
                href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg(logo, exportPalette(scheme, hues)))}`}
                filename={`${slug}-${logo.variant}-${scheme}.svg`}
                label={`${logo.label}, for ${scheme} backgrounds`}
                format="SVG"
                detail={`Minimum width ${logo.minWidth}px`}
              />
            )),
          )}
        </div>
      </BrandSection>
      <BrandSection id="downloads-generated" title="Favicons, app icons and social images">
        {assets === undefined ? (
          <p className="g-notice" role="note">
            Generated files appear here after <code>make brand-assets</code>.
          </p>
        ) : (
          <div className="g-grid-2">
            {assets.files.flatMap((record) => {
              const url = urls[record.file];
              return url
                ? [
                    <AssetDownload
                      key={record.file}
                      href={url}
                      filename={record.file}
                      label={record.label}
                      format={record.format}
                      detail={detailOf(record)}
                    />,
                  ]
                : [];
            })}
          </div>
        )}
      </BrandSection>
      <BrandSection
        id="downloads-pdf"
        title="Brand book PDF"
        description="Every page of this book on A4, light, ready to share."
      >
        <p>
          <a href={href("/brand/print")}>Open the print view</a>, then choose Save as PDF.
        </p>
      </BrandSection>
    </article>
  );
}

export function BrandDownloadsRoute({ brand }: { brand: Brand }) {
  return <BrandDownloadsPage brand={brand} assets={GENERATED_ASSETS} urls={GENERATED_URLS} />;
}
