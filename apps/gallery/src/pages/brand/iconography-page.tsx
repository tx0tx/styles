import { BrandSection, DoDont } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import * as Icons from "@styles-src/internal/icons.tsx";
import { PageHeader } from "../../ui.tsx";

const GRID_CELLS = 24;
const ICON_SIZES_PX = [16, 20, 24] as const;

const ICON_SET = Object.entries(Icons)
  .filter(
    (entry): entry is [string, typeof Icons.CheckIcon] =>
      entry[0].endsWith("Icon") && typeof entry[1] === "function",
  )
  .map(([name, Icon]) => ({ name: name.slice(0, -"Icon".length), Icon }))
  .sort((a, b) => a.name.localeCompare(b.name));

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
      <BrandSection
        id="iconography-grid"
        title="Grid and stroke"
        description="Icons are drawn on a 24 × 24 grid with a 2 px stroke and round caps and joins."
      >
        <div className="g-icon-grid" aria-hidden="true">
          <svg className="g-icon-grid__lines" viewBox="0 0 24 24" aria-hidden="true">
            {Array.from({ length: GRID_CELLS + 1 }, (_, index) => (
              <g key={index}>
                <line x1={index} y1={0} x2={index} y2={GRID_CELLS} />
                <line x1={0} y1={index} x2={GRID_CELLS} y2={index} />
              </g>
            ))}
          </svg>
          <Icons.LayersIcon className="g-icon-grid__icon" />
        </div>
      </BrandSection>
      <BrandSection
        id="iconography-sizes"
        title="Sizes"
        description="Match the icon to the text beside it: 16 px with small text, 20 px with body text, 24 px on its own."
      >
        <div className="g-icon-sizes">
          {ICON_SIZES_PX.map((size) => (
            <figure key={size}>
              <Icons.BellIcon width={size} height={size} />
              <figcaption className="g-meta">{size} px</figcaption>
            </figure>
          ))}
        </div>
      </BrandSection>
      <BrandSection id="iconography-colour" title="Colour">
        <div className="g-grid-2">
          <DoDont
            kind="do"
            example={
              <span className="g-icon-label" data-tone="danger">
                <Icons.TrashIcon /> Delete project
              </span>
            }
          >
            Colour an icon and its label together.
          </DoDont>
          <DoDont
            kind="dont"
            example={
              <span className="g-icon-label">
                <Icons.TrashIcon className="g-icon-label__icon" data-tone="danger" /> Delete project
              </span>
            }
          >
            Don't colour an icon on its own: the colour then means nothing to someone who cannot see
            it.
          </DoDont>
        </div>
      </BrandSection>
      <BrandSection
        id="iconography-set"
        title="Icon set"
        description="The icons the components draw with. For icons in your app, use lucide-react: it is drawn on the same grid and stroke."
      >
        <ul className="g-icon-set">
          {ICON_SET.map(({ name, Icon }) => (
            <li key={name} className="g-icon-tile">
              <Icon width={24} height={24} />
              <code>{name}</code>
            </li>
          ))}
        </ul>
      </BrandSection>
    </article>
  );
}
