import { TableOfContents, type TableOfContentsItem } from "./table-of-contents.tsx";

const ARTICLE_OUTLINE: TableOfContentsItem[] = [
  { id: "toc-overview", label: "Overview", level: 2 },
  { id: "toc-install", label: "Installation", level: 2 },
  { id: "toc-npm", label: "With npm", level: 3 },
  { id: "toc-pnpm", label: "With pnpm", level: 3 },
  { id: "toc-usage", label: "Usage", level: 2 },
];

export function Nested() {
  return <TableOfContents items={ARTICLE_OUTLINE} />;
}

export function ActiveOverride() {
  return (
    <TableOfContents items={ARTICLE_OUTLINE} activeId="toc-pnpm" aria-label="Sur cette page" />
  );
}

export function BesideArticle() {
  return (
    <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
      <article style={{ flex: 1 }}>
        <h2 id="toc-overview">Overview</h2>
        <p>Release notes are generated from your merged pull requests.</p>
        <h2 id="toc-install">Installation</h2>
        <p>Add the package with your package manager.</p>
        <h3 id="toc-npm">With npm</h3>
        <h3 id="toc-pnpm">With pnpm</h3>
        <h2 id="toc-usage">Usage</h2>
      </article>
      <div style={{ position: "sticky", top: 0 }}>
        <TableOfContents items={ARTICLE_OUTLINE} />
      </div>
    </div>
  );
}
