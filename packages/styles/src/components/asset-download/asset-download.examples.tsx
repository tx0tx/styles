import { Logo } from "../logo/logo.tsx";
import { AssetDownload } from "./asset-download.tsx";

export function LogoFile() {
  return (
    <AssetDownload
      href="#mark-light"
      filename="jplimack-mark.svg"
      label="Mark, for light backgrounds"
      format="SVG"
      detail="64 × 64"
      preview={<Logo variant="mark" height="2rem" label="" />}
    />
  );
}

export function SocialImage() {
  return (
    <AssetDownload
      href="#social-card"
      filename="jplimack-social-card.png"
      label="Social card"
      format="PNG"
      detail="1200 × 630 · 48 kB"
    />
  );
}

export function Archive() {
  return (
    <AssetDownload
      href="#brand-assets"
      filename="jplimack-brand-assets.zip"
      label="Every brand asset"
      format="ZIP"
      detail="14 files · 310 kB"
    />
  );
}

export function NoDetail() {
  return <AssetDownload href="#favicon" filename="favicon.ico" label="Favicon" format="ICO" />;
}
