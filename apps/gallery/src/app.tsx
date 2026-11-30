import brand from "virtual:jp-brand";
import index from "virtual:jp-manifest-index";
import {
  Button,
  Kbd,
  Logo,
  Select,
  ThemeToggle,
  useCommandPaletteShortcut,
} from "@jplimack/styles";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Navigation } from "./navigation.tsx";
import { BRAND_ROUTES } from "./pages/brand-routes.ts";
import { routeQuery } from "./route-query.ts";
import { href, useRoute } from "./router.ts";
import { ROUTE as PICKER_ROUTE } from "./theme-picker/picker-state.ts";
import { useApplyPickerTheme } from "./theme-picker/use-applied-theme.ts";
import { ErrorBoundary } from "./ui.tsx";

const ExamplesPage = lazy(() =>
  import("./docs/examples-page.tsx").then((module) => ({ default: module.ExamplesPage })),
);
const GettingStartedPage = lazy(() =>
  import("./docs/getting-started-page.tsx").then((module) => ({
    default: module.GettingStartedPage,
  })),
);
const McpPage = lazy(() =>
  import("./docs/mcp-page.tsx").then((module) => ({ default: module.McpPage })),
);
const ProjectPage = lazy(() =>
  import("./docs/project-page.tsx").then((module) => ({ default: module.ProjectPage })),
);
const RecipeRoute = lazy(() =>
  import("./docs/recipe-route.tsx").then((module) => ({ default: module.RecipeRoute })),
);
const ThemingPage = lazy(() =>
  import("./docs/theming-page.tsx").then((module) => ({ default: module.ThemingPage })),
);
const BRAND_PAGE_COMPONENTS = new Map(
  BRAND_ROUTES.map((entry) => [
    entry.path,
    lazy(() => entry.load().then((Page) => ({ default: Page }))),
  ]),
);
const BrandPrintPage = lazy(() =>
  import("./pages/brand/print-page.tsx").then((module) => ({ default: module.BrandPrintPage })),
);
const ComponentRoute = lazy(() =>
  import("./pages/component-route.tsx").then((module) => ({ default: module.ComponentRoute })),
);
const HomePage = lazy(() =>
  import("./pages/home-page.tsx").then((module) => ({ default: module.HomePage })),
);
const TokensPage = lazy(() =>
  import("./pages/tokens-page.tsx").then((module) => ({ default: module.TokensPage })),
);
const ThemeEditor = lazy(() =>
  import("./theme-editor.tsx").then((module) => ({ default: module.ThemeEditor })),
);
const ThemePickerPage = lazy(() =>
  import("./theme-picker/theme-picker-page.tsx").then((module) => ({
    default: module.ThemePickerPage,
  })),
);

const GallerySearch = lazy(() =>
  import("./search/search-palette.tsx").then((module) => ({ default: module.GallerySearch })),
);

const PREVIEW_WIDTHS = [
  { value: "100%", label: "Full width" },
  { value: "48rem", label: "Tablet · 768" },
  { value: "23.4375rem", label: "Phone · 375" },
];

const READING_DIRECTIONS = [
  { value: "ltr", label: "Left to right" },
  { value: "rtl", label: "Right to left" },
];

function PageLoading() {
  return (
    <p className="g-meta" role="status">
      Loading…
    </p>
  );
}

function Page({
  route,
  path,
  previewWidth,
  direction,
}: {
  route: string;
  path: string;
  previewWidth: string;
  direction: "ltr" | "rtl";
}) {
  if (path.startsWith(PICKER_ROUTE)) return <ThemePickerPage route={route} />;
  if (path === "/") return <HomePage index={index} brandName={brand.name} />;
  if (path === "/brand/print") return <BrandPrintPage brand={brand} />;
  const BrandPage = BRAND_PAGE_COMPONENTS.get(path);
  if (BrandPage) return <BrandPage brand={brand} />;
  if (path === "/docs/getting-started") return <GettingStartedPage />;
  if (path === "/docs/project") return <ProjectPage />;
  if (path === "/docs/theming") return <ThemingPage />;
  if (path === "/docs/examples") return <ExamplesPage />;
  if (path === "/docs/mcp") return <McpPage />;
  const recipeSlug = /^\/docs\/recipes\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (path === "/docs/recipes" || index.recipes.some((recipe) => recipe.slug === recipeSlug))
    return <RecipeRoute route={path} previewWidth={previewWidth} />;
  if (path === "/foundations/tokens")
    return <TokensPage key={route} initialQuery={routeQuery(route, "q")} />;
  const slug = /^\/components\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (slug && index.components.some((component) => component.slug === slug))
    return <ComponentRoute slug={slug} previewWidth={previewWidth} direction={direction} />;
  return (
    <article>
      <h1>Page not found</h1>
      <p>
        Nothing lives at <code>{route}</code>. <a href={href("/")}>Back to the home page</a>.
      </p>
    </article>
  );
}

export function App() {
  const route = useRoute();
  const search = useCommandPaletteShortcut();
  const [searchMounted, setSearchMounted] = useState(false);
  useEffect(() => {
    if (search.open) setSearchMounted(true);
  }, [search.open]);
  const [previewWidth, setPreviewWidth] = useState("100%");
  const [editorOpen, setEditorOpen] = useState(false);
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  useApplyPickerTheme();
  useEffect(() => {
    document.title = `${brand.name} Styles`;
  }, []);
  // Picks live in the query, so a pick must not look like a page change.
  const path = route.split("?")[0] ?? route;

  // Changing page should start at the top with focus on the new content.
  const firstRender = useRef(true);
  useEffect(() => {
    // On first load focus stays at the top of the document, so the skip link is reachable.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById("main")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="g-shell" data-editor-open={editorOpen ? "" : undefined}>
      <a className="g-skip" href="#main">
        Skip to content
      </a>
      <div className="g-sidebar">
        <a className="g-sidebar__brand" href={href("/")}>
          <Logo height="1.75rem" brand={brand} label={`${brand.name} Styles home`} />
        </a>
        <Button
          variant="outline"
          tone="neutral"
          size="sm"
          aria-keyshortcuts="Meta+K Control+K"
          onClick={() => {
            setSearchMounted(true);
            search.onOpenChange(true);
          }}
        >
          Search <Kbd>⌘K</Kbd>
        </Button>
        <Navigation route={path} components={index.components} />
      </div>
      <div className="g-main">
        <header className="g-topbar">
          <span className="g-meta">
            {index.components.length} components · {index.package}
          </span>
          <div className="g-topbar__tools">
            <Select
              size="sm"
              aria-label="Preview width"
              items={PREVIEW_WIDTHS}
              value={previewWidth}
              onValueChange={(next) => setPreviewWidth(next ?? "100%")}
            />
            <Select
              size="sm"
              aria-label="Reading direction"
              items={READING_DIRECTIONS}
              value={direction}
              onValueChange={(next) => setDirection(next === "rtl" ? "rtl" : "ltr")}
            />
            <ThemeToggle />
            <Button
              size="sm"
              variant={editorOpen ? "soft" : "outline"}
              aria-expanded={editorOpen}
              onClick={() => setEditorOpen((open) => !open)}
            >
              Theme editor
            </Button>
          </div>
        </header>
        <main id="main" className="g-content" tabIndex={-1}>
          <ErrorBoundary key={path}>
            <Suspense fallback={<PageLoading />}>
              <Page route={route} path={path} previewWidth={previewWidth} direction={direction} />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
      {editorOpen ? (
        <Suspense fallback={null}>
          <ThemeEditor />
        </Suspense>
      ) : null}
      {searchMounted ? (
        <Suspense fallback={null}>
          <GallerySearch
            open={search.open}
            onOpenChange={search.onOpenChange}
            components={index.components}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
