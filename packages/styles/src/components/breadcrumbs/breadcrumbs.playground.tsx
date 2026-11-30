import { BreadcrumbItem, Breadcrumbs, type BreadcrumbsProps } from "./breadcrumbs.tsx";

export function Playground(props: BreadcrumbsProps) {
  return (
    <Breadcrumbs {...props}>
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem href="/projects">Projects</BreadcrumbItem>
      <BreadcrumbItem current>Atlas</BreadcrumbItem>
    </Breadcrumbs>
  );
}
