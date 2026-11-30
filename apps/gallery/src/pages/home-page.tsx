import { CATEGORIES, Kbd } from "@jplimack/styles";
import type { ManifestIndex } from "../manifest-index.ts";
import { href } from "../router.ts";
import {
  BRAND_PAGES,
  categoryLabel,
  componentPath,
  DOCS_PAGES,
  EXPLORE_PAGES,
  FOUNDATION_PAGES,
  type SitePage,
} from "../site-map.ts";
import { PageHeader, Section } from "../ui.tsx";

const START_HERE = DOCS_PAGES.slice(0, 3);

function docsPage(label: string): SitePage[] {
  return DOCS_PAGES.filter((page) => page.label === label);
}

const ALSO_HERE: SitePage[] = [
  ...docsPage("Examples"),
  ...docsPage("MCP server"),
  ...FOUNDATION_PAGES.filter((page) => page.label === "Tokens"),
  ...EXPLORE_PAGES.filter((page) => page.label === "Theme picker"),
  ...BRAND_PAGES.filter((page) => page.label === "Overview").map((page) => ({
    ...page,
    label: "Brand book",
  })),
];

export function HomePage({ index, brandName }: { index: ManifestIndex; brandName: string }) {
  const groups = CATEGORIES.flatMap((category) => {
    const items = index.components.filter((component) => component.category === category);
    return items.length > 0 ? [{ category, items }] : [];
  });
  return (
    <article>
      <PageHeader
        eyebrow="Design system"
        title={`${brandName} Styles`}
        lead="Tokens, themeable React components, charts and a brand book, with an MCP server so coding agents build with them correctly."
      />
      <p className="g-meta g-home__meta">
        {index.components.length} components in {groups.length} categories · Press <Kbd>⌘K</Kbd> to
        search
      </p>
      <Section title="Start here" id="start">
        <ol className="g-home__steps">
          {START_HERE.map((page) => (
            <li key={page.path}>
              <a href={href(page.path)}>{page.label}</a>
              <p>{page.description}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Components" id="components">
        {groups.length === 0 ? (
          <p>No components yet.</p>
        ) : (
          <div className="g-home__index">
            {groups.map(({ category, items }) => (
              <div key={category} className="g-home__category">
                <h3>
                  {categoryLabel(category)} <span className="g-home__count">{items.length}</span>
                </h3>
                <ul className="g-home__links">
                  {items.map((component) => (
                    <li key={component.slug}>
                      <a href={href(componentPath(component.slug))}>{component.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Section>
      <Section title="Also here" id="more">
        <ul className="g-home__more">
          {ALSO_HERE.map((page) => (
            <li key={page.path}>
              <a href={href(page.path)}>{page.label}</a>
              <p>{page.description}</p>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}
