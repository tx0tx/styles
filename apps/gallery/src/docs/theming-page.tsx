import { themingSections } from "@mcp-src/guide.ts";
import { PageHeader } from "../ui.tsx";
import { GuideSectionView } from "./guide-view.tsx";

export function ThemingPage() {
  return (
    <article>
      <PageHeader
        eyebrow="Docs"
        title="Theming"
        lead="Every colour, radius, font and density is a CSS variable. Change the seeds, scope a theme to a region, or generate one in TypeScript with contrast checks."
      />
      {themingSections.map((section) => (
        <GuideSectionView key={section.id} section={section} />
      ))}
    </article>
  );
}
