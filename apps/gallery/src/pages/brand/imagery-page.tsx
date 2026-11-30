import { BrandSection } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { PageHeader } from "../../ui.tsx";

export function BrandImageryPage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Imagery"
        lead="Real product and real data, cropped tight."
      />
      <BrandSection id="imagery-rules" title="Rules">
        <ul className="g-list">
          {brand.imagery.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </BrandSection>
    </article>
  );
}
