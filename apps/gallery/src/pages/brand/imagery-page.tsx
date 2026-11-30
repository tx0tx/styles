import { AspectRatio, BrandSection, DoDont } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { ImageIcon } from "@styles-src/internal/icons.tsx";
import { withCustomProperties } from "@styles-src/internal/layout-style.ts";
import { PageHeader } from "../../ui.tsx";

const FRAMES = [
  { ratio: 16 / 9, label: "16:9", use: "Heroes, social cards, slides" },
  { ratio: 4 / 3, label: "4:3", use: "Cards and articles" },
  { ratio: 1, label: "1:1", use: "Avatars and thumbnails" },
] as const;

const FRAME_STYLE = withCustomProperties(
  { "--jp-aspect-ratio-radius": "var(--jp-radius-lg)" },
  undefined,
);
const COMPOSITION_RATIO = 4 / 3;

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
      <BrandSection id="imagery-frames" title="Frames">
        <div className="g-frames">
          {FRAMES.map((frame) => (
            <figure key={frame.label} className="g-frame">
              <AspectRatio ratio={frame.ratio} style={FRAME_STYLE}>
                <div className="g-frame__placeholder">
                  <ImageIcon />
                </div>
              </AspectRatio>
              <figcaption className="g-frame__caption">
                {frame.label} · {frame.use}
              </figcaption>
            </figure>
          ))}
        </div>
      </BrandSection>
      <BrandSection id="imagery-composition" title="Composition">
        <div className="g-grid-2">
          <DoDont
            kind="do"
            example={
              <AspectRatio ratio={COMPOSITION_RATIO}>
                <div className="g-frame__placeholder">
                  <span className="g-frame__subject" />
                </div>
              </AspectRatio>
            }
          >
            One subject, cropped tight.
          </DoDont>
          <DoDont
            kind="dont"
            example={
              <AspectRatio ratio={COMPOSITION_RATIO}>
                <div className="g-frame__placeholder" data-layout="scattered">
                  <span className="g-frame__subject" />
                  <span className="g-frame__subject" />
                  <span className="g-frame__subject" />
                </div>
              </AspectRatio>
            }
          >
            Don't let several subjects compete for attention.
          </DoDont>
        </div>
        <div className="g-grid-2">
          <DoDont
            kind="do"
            example={
              <div className="g-frame">
                <AspectRatio ratio={COMPOSITION_RATIO}>
                  <div className="g-frame__placeholder">
                    <ImageIcon />
                  </div>
                </AspectRatio>
                <p className="g-frame__caption">Quarterly revenue by region</p>
              </div>
            }
          >
            Set words in type next to the image.
          </DoDont>
          <DoDont
            kind="dont"
            example={
              <AspectRatio ratio={COMPOSITION_RATIO}>
                <div className="g-frame__placeholder">
                  <span className="g-frame__baked-text">SALE 50%</span>
                </div>
              </AspectRatio>
            }
          >
            Don't bake text into the image.
          </DoDont>
        </div>
      </BrandSection>
    </article>
  );
}
