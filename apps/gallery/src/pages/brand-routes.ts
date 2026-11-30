import type { Brand } from "@jplimack/styles/brand";
import type { ComponentType } from "react";
import { BRAND_PAGES, type SitePage } from "../site-map.ts";

export type BrandPageLoader = () => Promise<ComponentType<{ brand: Brand }>>;

const pages = () => import("./brand-pages.tsx");

/** One loader per BRAND_PAGES label (labels do not move when a path does). app.tsx wraps each in React.lazy; tests await them directly. */
export const BRAND_LOADERS: Readonly<Record<string, BrandPageLoader>> = {
  Overview: () => pages().then((module) => module.BrandOverview),
  Logo: () => pages().then((module) => module.BrandLogoPage),
  Colour: () => pages().then((module) => module.BrandColourPage),
  Typography: () => pages().then((module) => module.BrandTypographyPage),
  "Voice and tone": () => pages().then((module) => module.BrandVoicePage),
  Iconography: () =>
    import("./brand/iconography-page.tsx").then((module) => module.BrandIconographyPage),
  Imagery: () => import("./brand/imagery-page.tsx").then((module) => module.BrandImageryPage),
  Motion: () => import("./brand/motion-page.tsx").then((module) => module.BrandMotionPage),
  "Layout and spacing": () =>
    import("./brand/layout-page.tsx").then((module) => module.BrandLayoutPage),
  Applications: () =>
    import("./brand/applications-page.tsx").then((module) => module.BrandApplicationsPage),
  Downloads: () =>
    import("./brand/downloads-page.tsx").then((module) => module.BrandDownloadsRoute),
};

export interface BrandRoute extends SitePage {
  load: BrandPageLoader;
}

export const BRAND_ROUTES: readonly BrandRoute[] = BRAND_PAGES.flatMap((page) => {
  const load = BRAND_LOADERS[page.label];
  return load ? [{ ...page, load }] : [];
});
