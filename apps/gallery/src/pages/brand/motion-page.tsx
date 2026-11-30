import { BrandSection } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { PageHeader } from "../../ui.tsx";

export function BrandMotionPage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Motion"
        lead="Short, purposeful and always optional."
      />
      <BrandSection id="motion-rules" title="Rules">
        <ul className="g-list">
          {brand.motion.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </BrandSection>
    </article>
  );
}
