import { CATEGORIES, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@jplimack/styles";
import { type ReactNode, useEffect, useState } from "react";
import type { ComponentSummary } from "./manifest-index.ts";
import { loadOpenSections, saveOpenSections } from "./nav-state.ts";
import { href } from "./router.ts";
import {
  BRAND_PAGES,
  categoryLabel,
  componentPath,
  DOCS_PAGES,
  EXPLORE_PAGES,
  FOUNDATION_PAGES,
  type SitePage,
} from "./site-map.ts";
import { ROUTE as PICKER_ROUTE } from "./theme-picker/picker-state.ts";

function NavLink({ path, label, current }: { path: string; label: string; current: string }) {
  return (
    <a href={href(path)} aria-current={current === path ? "page" : undefined}>
      {label}
    </a>
  );
}

interface NavSection {
  id: string;
  label: string;
  count?: number;
  contains: (route: string) => boolean;
  links: ReactNode;
}

function pageSection(
  id: string,
  label: string,
  pages: readonly SitePage[],
  route: string,
): NavSection {
  return {
    id,
    label,
    contains: (candidate) => pages.some((page) => page.path === candidate),
    links: pages.map((page) => (
      <li key={page.path}>
        <NavLink path={page.path} label={page.label} current={route} />
      </li>
    )),
  };
}

export function Navigation({
  route,
  components,
}: {
  route: string;
  components: ComponentSummary[];
}) {
  const byCategory = CATEGORIES.map((category) => ({
    category,
    items: components.filter((component) => component.category === category),
  })).filter((group) => group.items.length > 0);
  const sections: NavSection[] = [
    pageSection("docs", "Docs", DOCS_PAGES, route),
    {
      id: "explore",
      label: "Explore",
      contains: (candidate) => candidate.startsWith(PICKER_ROUTE),
      links: EXPLORE_PAGES.map((page) => (
        <li key={page.path}>
          <a href={href(page.path)} aria-current={route.startsWith(page.path) ? "page" : undefined}>
            {page.label}
          </a>
        </li>
      )),
    },
    pageSection("brand", "Brand book", BRAND_PAGES, route),
    pageSection("foundations", "Foundations", FOUNDATION_PAGES, route),
    ...byCategory.map((group) => ({
      id: group.category,
      label: categoryLabel(group.category),
      count: group.items.length,
      contains: (candidate: string) =>
        group.items.some((component) => componentPath(component.slug) === candidate),
      links: group.items.map((component) => (
        <li key={component.slug}>
          <NavLink path={componentPath(component.slug)} label={component.name} current={route} />
        </li>
      )),
    })),
  ];

  const [open, setOpen] = useState(loadOpenSections);
  const current = sections.find((section) => section.contains(route))?.id;
  useEffect(() => {
    if (current === undefined) return;
    setOpen((previous) => {
      if (previous.includes(current)) return previous;
      const next = [...previous, current];
      saveOpenSections(next);
      return next;
    });
  }, [current]);

  function toggle(id: string, next: boolean) {
    setOpen((previous) => {
      const updated = next
        ? previous.includes(id)
          ? previous
          : [...previous, id]
        : previous.filter((entry) => entry !== id);
      saveOpenSections(updated);
      return updated;
    });
  }

  return (
    <nav className="g-nav" aria-label="Gallery">
      {sections.map((section) => (
        <Collapsible
          key={section.id}
          open={open.includes(section.id) || section.id === current}
          onOpenChange={(next) => toggle(section.id, next)}
          className="g-nav__section"
        >
          <h2>
            <CollapsibleTrigger className="g-nav__toggle">
              {section.label}
              {section.count === undefined ? null : (
                <span className="g-nav__count">{section.count}</span>
              )}
            </CollapsibleTrigger>
          </h2>
          <CollapsibleContent>
            <ul>{section.links}</ul>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </nav>
  );
}
