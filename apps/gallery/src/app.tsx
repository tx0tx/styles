import manifest from "virtual:jp-manifest";
import {
  Button,
  CATEGORIES,
  type ComponentDoc,
  Input,
  Logo,
  Select,
  ThemeToggle,
} from "@jplimack/styles";
import { jplimack } from "@jplimack/styles/brand";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { findRecipe } from "./docs/recipe-routes.ts";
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
const RecipePage = lazy(() =>
  import("./docs/recipes-page.tsx").then((module) => ({ default: module.RecipePage })),
);
const RecipesIndexPage = lazy(() =>
  import("./docs/recipes-page.tsx").then((module) => ({ default: module.RecipesIndexPage })),
);
const ThemingPage = lazy(() =>
  import("./docs/theming-page.tsx").then((module) => ({ default: module.ThemingPage })),
);
const BrandColourPage = lazy(() =>
  import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandColourPage })),
);
const BrandGuidelinesPage = lazy(() =>
  import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandGuidelinesPage })),
);
const BrandLogoPage = lazy(() =>
  import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandLogoPage })),
);
const BrandOverview = lazy(() =>
  import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandOverview })),
);
const BrandTypographyPage = lazy(() =>
  import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandTypographyPage })),
);
const BrandVoicePage = lazy(() =>
  import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandVoicePage })),
);
const ComponentPage = lazy(() =>
  import("./pages/component-page.tsx").then((module) => ({ default: module.ComponentPage })),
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

const brand = jplimack;

const DOCS_PAGES = [
  { path: "/docs/getting-started", label: "Getting started" },
  { path: "/docs/project", label: "Using it in a project" },
  { path: "/docs/theming", label: "Theming" },
  { path: "/docs/examples", label: "Examples" },
  { path: "/docs/recipes", label: "Page recipes" },
  { path: "/docs/mcp", label: "MCP server" },
];

const BRAND_PAGES = [
  { path: "/", label: "Overview" },
  { path: "/brand/logo", label: "Logo" },
  { path: "/brand/colour", label: "Colour" },
  { path: "/brand/typography", label: "Typography" },
  { path: "/brand/voice", label: "Voice and tone" },
  { path: "/brand/guidelines", label: "Icons, imagery, motion" },
];

const PREVIEW_WIDTHS = [
  { value: "100%", label: "Full width" },
  { value: "48rem", label: "Tablet · 768" },
  { value: "23.4375rem", label: "Phone · 375" },
];

function PageLoading() {
  return (
    <p className="g-meta" role="status">
      Loading…
    </p>
  );
}

function categoryLabel(category: string): string {
  const words = category.replace("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function NavLink({ path, label, current }: { path: string; label: string; current: string }) {
  return (
    <a href={href(path)} aria-current={current === path ? "page" : undefined}>
      {label}
    </a>
  );
}

function Navigation({ route, components }: { route: string; components: ComponentDoc[] }) {
  const byCategory = CATEGORIES.map((category) => ({
    category,
    items: components.filter((component) => component.category === category),
  })).filter((group) => group.items.length > 0);
  return (
    <nav className="g-nav" aria-label="Gallery">
      <h2>Docs</h2>
      <ul>
        {DOCS_PAGES.map((page) => (
          <li key={page.path}>
            <NavLink path={page.path} label={page.label} current={route} />
          </li>
        ))}
      </ul>
      <h2>Explore</h2>
      <ul>
        <li>
          <a
            href={href(PICKER_ROUTE)}
            aria-current={route.startsWith(PICKER_ROUTE) ? "page" : undefined}
          >
            Theme picker
          </a>
        </li>
      </ul>
      <h2>Brand book</h2>
      <ul>
        {BRAND_PAGES.map((page) => (
          <li key={page.path}>
            <NavLink path={page.path} label={page.label} current={route} />
          </li>
        ))}
      </ul>
      <h2>Foundations</h2>
      <ul>
        <li>
          <NavLink path="/foundations/tokens" label="Tokens" current={route} />
        </li>
      </ul>
      {byCategory.map((group) => (
        <div key={group.category}>
          <h2>{categoryLabel(group.category)}</h2>
          <ul>
            {group.items.map((component) => (
              <li key={component.slug}>
                <NavLink
                  path={`/components/${component.slug}`}
                  label={component.name}
                  current={route}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Page({ route, previewWidth }: { route: string; previewWidth: string }) {
  if (route.startsWith(PICKER_ROUTE)) return <ThemePickerPage route={route} />;
  if (route === "/") return <BrandOverview brand={brand} />;
  if (route === "/brand/logo") return <BrandLogoPage brand={brand} />;
  if (route === "/brand/colour") return <BrandColourPage brand={brand} />;
  if (route === "/brand/typography") return <BrandTypographyPage brand={brand} />;
  if (route === "/brand/voice") return <BrandVoicePage brand={brand} />;
  if (route === "/brand/guidelines") return <BrandGuidelinesPage brand={brand} />;
  if (route === "/docs/getting-started") return <GettingStartedPage />;
  if (route === "/docs/project") return <ProjectPage />;
  if (route === "/docs/theming") return <ThemingPage />;
  if (route === "/docs/examples") return <ExamplesPage />;
  if (route === "/docs/mcp") return <McpPage />;
  if (route === "/docs/recipes") return <RecipesIndexPage recipes={manifest.recipes} />;
  const recipe = findRecipe(manifest.recipes, route);
  if (recipe) return <RecipePage key={recipe.slug} recipe={recipe} previewWidth={previewWidth} />;
  if (route === "/foundations/tokens") return <TokensPage />;
  const slug = /^\/components\/([a-z0-9-]+)$/.exec(route)?.[1];
  const component = manifest.components.find((candidate) => candidate.slug === slug);
  if (component)
    return <ComponentPage key={component.slug} component={component} previewWidth={previewWidth} />;
  return (
    <article>
      <h1>Page not found</h1>
      <p>
        Nothing lives at <code>{route}</code>. <a href={href("/")}>Back to the overview</a>.
      </p>
    </article>
  );
}

export function App() {
  const route = useRoute();
  const [query, setQuery] = useState("");
  const [previewWidth, setPreviewWidth] = useState("100%");
  const [editorOpen, setEditorOpen] = useState(false);
  useApplyPickerTheme();
  // Picks live in the query, so a pick must not look like a page change.
  const path = route.split("?")[0] ?? route;

  const needle = query.trim().toLowerCase();
  const components = manifest.components.filter(
    (component) =>
      needle === "" ||
      component.name.toLowerCase().includes(needle) ||
      component.description.toLowerCase().includes(needle),
  );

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
          <Logo height="1.75rem" label={`${brand.name} Styles home`} />
        </a>
        <Input
          type="search"
          size="sm"
          aria-label="Filter components"
          placeholder="Filter components"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Navigation route={path} components={components} />
      </div>
      <div className="g-main">
        <header className="g-topbar">
          <span className="g-meta">
            {manifest.components.length} components · {manifest.package}
          </span>
          <div className="g-topbar__tools">
            <Select
              size="sm"
              aria-label="Preview width"
              items={PREVIEW_WIDTHS}
              value={previewWidth}
              onValueChange={(next) => setPreviewWidth(next ?? "100%")}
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
              <Page route={route} previewWidth={previewWidth} />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
      {editorOpen ? (
        <Suspense fallback={null}>
          <ThemeEditor />
        </Suspense>
      ) : null}
    </div>
  );
}
