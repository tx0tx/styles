import { BreadcrumbItem, Breadcrumbs } from "./breadcrumbs.tsx";

export function Basic() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem href="/projects">Projects</BreadcrumbItem>
      <BreadcrumbItem current>Atlas</BreadcrumbItem>
    </Breadcrumbs>
  );
}

export function CollapsedMiddle() {
  return (
    <Breadcrumbs maxItems={4}>
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem href="/docs">Docs</BreadcrumbItem>
      <BreadcrumbItem href="/docs/guides">Guides</BreadcrumbItem>
      <BreadcrumbItem href="/docs/guides/deploy">Deployment</BreadcrumbItem>
      <BreadcrumbItem href="/docs/guides/deploy/docker">Docker</BreadcrumbItem>
      <BreadcrumbItem current>Compose files</BreadcrumbItem>
    </Breadcrumbs>
  );
}

export function CustomSeparator() {
  return (
    <Breadcrumbs
      separator="/"
      aria-label="Fil d'Ariane"
      ellipsisLabel="Afficher les pages masquées"
    >
      <BreadcrumbItem href="/">Accueil</BreadcrumbItem>
      <BreadcrumbItem href="/boutique">Boutique</BreadcrumbItem>
      <BreadcrumbItem current>Chaussures</BreadcrumbItem>
    </Breadcrumbs>
  );
}
