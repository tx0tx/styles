import type { TokenRecord } from "@jplimack/styles";
import type { ComponentSummary } from "../manifest-index.ts";
import {
  BRAND_PAGES,
  categoryLabel,
  componentPath,
  DOCS_PAGES,
  EXPLORE_PAGES,
  FOUNDATION_PAGES,
  type SitePage,
} from "../site-map.ts";

export interface SearchItem {
  value: string;
  label: string;
  hint: string;
  keywords: string[];
}

export interface SearchGroup {
  heading: string;
  items: SearchItem[];
}

/** Tokens stay out of the list until the search has this many characters. */
export const TOKEN_QUERY_MIN = 2;

function pageItems(pages: readonly SitePage[], hint: string): SearchItem[] {
  return pages.map((page) => ({
    value: page.path,
    label: page.label,
    hint,
    keywords: [page.label],
  }));
}

export function buildSearchIndex(
  components: ComponentSummary[],
  tokens: TokenRecord[],
): SearchGroup[] {
  const groups: SearchGroup[] = [
    {
      heading: "Pages",
      items: [
        ...pageItems(DOCS_PAGES, "Docs"),
        ...pageItems(EXPLORE_PAGES, "Explore"),
        ...pageItems(FOUNDATION_PAGES, "Foundations"),
        ...pageItems(BRAND_PAGES, "Brand book"),
      ],
    },
    {
      heading: "Components",
      items: [...components]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((component) => ({
          value: componentPath(component.slug),
          label: component.name,
          hint: categoryLabel(component.category),
          keywords: [component.name, component.slug, component.category],
        })),
    },
    {
      heading: "Tokens",
      items: tokens.map((token) => ({
        value: `/foundations/tokens?q=${token.name}`,
        label: token.cssVar,
        hint: token.group,
        keywords: [token.name, token.group],
      })),
    },
  ];
  return groups.filter((group) => group.items.length > 0);
}
