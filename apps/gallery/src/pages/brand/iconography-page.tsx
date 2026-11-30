import { BrandSection } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { PageHeader } from "../../ui.tsx";

export function BrandIconographyPage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Iconography"
        lead="Line icons that take the colour and size of the text around them."
      />
      <BrandSection id="iconography-rules" title="Rules">
        <ul className="g-list">
          {brand.iconography.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </BrandSection>
    </article>
  );
}
