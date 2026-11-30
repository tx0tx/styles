import { AspectRatio, BrandSection, Logo } from "@jplimack/styles";
import { AppIcon, type Brand, ICON_PADDING, SocialCard } from "@jplimack/styles/brand";
import { CodeBlock, PageHeader } from "../../ui.tsx";

const TOUCH_PREVIEW_PX = 90;
const ANDROID_PREVIEW_PX = 96;
const MASKABLE_PREVIEW_PX = 128;
const previewStyle = (px: number) => ({ inlineSize: `${px}px`, blockSize: `${px}px` });

const SAMPLE_PERSON = {
  name: "Alex Rivera",
  role: "Engineering lead",
  email: "alex@example.com",
} as const;
const SLIDE_SAMPLE = {
  section: "Quarterly review",
  title: "Revenue held steady while costs fell",
} as const;
const DOC_SAMPLE = {
  meta: "Internal · 29 November 2026",
  title: "Infrastructure plan for 2027",
} as const;
const SLIDE_RATIO = 16 / 9;
/** A4 is 1 : √2 (210 × 297 mm). */
const A4_RATIO = Math.SQRT1_2;

export function BrandApplicationsPage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Applications"
        lead="The brand where people meet it first: link previews, browser tabs, home screens, inboxes and slides."
      />
      <BrandSection
        id="applications-social"
        title="Social and link previews"
        description="Open Graph and social cards are 1200 × 630. The headline is the tagline unless a page sets its own."
      >
        <div className="g-grid-2" data-theme="light">
          <figure className="g-app-preview">
            <SocialCard
              brand={brand}
              className="g-social-card"
              role="img"
              aria-label={`Social card: ${brand.tagline}`}
            />
            <figcaption className="g-meta">Default</figcaption>
          </figure>
          <figure className="g-app-preview">
            <SocialCard
              brand={brand}
              eyebrow="Docs"
              title="Getting started with @jplimack/styles"
              className="g-social-card"
              role="img"
              aria-label="Social card: Getting started with @jplimack/styles"
            />
            <figcaption className="g-meta">Page-specific headline</figcaption>
          </figure>
        </div>
      </BrandSection>
      <BrandSection
        id="applications-icons"
        title="Favicon and app icons"
        description="Every icon is the mark. Touch and maskable icons sit on paper with padding, because the platform crops them."
      >
        <div className="g-icon-previews" data-theme="light">
          <figure>
            <AppIcon
              brand={brand}
              size={16}
              role="img"
              aria-label={`${brand.name} favicon, 16 by 16 pixels`}
            />
            <figcaption className="g-meta">favicon.ico · 16 × 16</figcaption>
          </figure>
          <figure>
            <AppIcon
              brand={brand}
              size={32}
              role="img"
              aria-label={`${brand.name} favicon, 32 by 32 pixels`}
            />
            <figcaption className="g-meta">favicon.ico · 32 × 32</figcaption>
          </figure>
          <figure>
            <AppIcon
              brand={brand}
              size={180}
              padding={ICON_PADDING.touch}
              background="var(--jp-color-bg)"
              style={previewStyle(TOUCH_PREVIEW_PX)}
              role="img"
              aria-label={`${brand.name} Apple touch icon`}
            />
            <figcaption className="g-meta">apple-touch-icon.png · 180 × 180</figcaption>
          </figure>
          <figure>
            <AppIcon
              brand={brand}
              size={192}
              style={previewStyle(ANDROID_PREVIEW_PX)}
              role="img"
              aria-label={`${brand.name} Android icon`}
            />
            <figcaption className="g-meta">icon-192.png · 192 × 192</figcaption>
          </figure>
          <figure>
            <span className="g-maskable">
              <AppIcon
                brand={brand}
                size={512}
                padding={ICON_PADDING.maskable}
                background="var(--jp-color-bg)"
                style={previewStyle(MASKABLE_PREVIEW_PX)}
                role="img"
                aria-label={`${brand.name} maskable icon`}
              />
            </span>
            <figcaption className="g-meta">icon-maskable-512.png · 512 × 512</figcaption>
          </figure>
        </div>
      </BrandSection>
      <BrandSection
        id="applications-signature"
        title="Email signature"
        description="Plain text and the wordmark. No banners, quotes or social icons."
      >
        <div className="g-grid-2">
          <div className="g-signature">
            <strong>{SAMPLE_PERSON.name}</strong>
            <span>{SAMPLE_PERSON.role}</span>
            <Logo brand={brand} variant="wordmark" height="1rem" label={brand.name} />
            <span>{SAMPLE_PERSON.email}</span>
          </div>
          <CodeBlock
            label="Copy text"
            code={`${SAMPLE_PERSON.name}\n${SAMPLE_PERSON.role} · ${brand.name}\n${SAMPLE_PERSON.email}`}
          />
        </div>
      </BrandSection>
      <BrandSection
        id="applications-slides"
        title="Slide header"
        description="Mark top left, section label beside it, one rule, then the title."
      >
        <AspectRatio ratio={SLIDE_RATIO} className="g-slide-frame">
          <div className="g-slide-header">
            <div className="g-slide-header__bar">
              <Logo brand={brand} variant="mark" height="1.5rem" label={brand.name} />
              <span className="g-slide-header__section">{SLIDE_SAMPLE.section}</span>
            </div>
            <p className="g-slide-header__title">{SLIDE_SAMPLE.title}</p>
          </div>
        </AspectRatio>
      </BrandSection>
      <BrandSection
        id="applications-documents"
        title="Document header"
        description="Lockup on the left, status and date on the right, a rule, then the title."
      >
        <div className="g-doc-frame">
          <AspectRatio ratio={A4_RATIO}>
            <div className="g-doc-header">
              <div className="g-doc-header__bar">
                <Logo brand={brand} variant="primary" height="1.25rem" label={brand.name} />
                <span className="g-doc-header__meta">{DOC_SAMPLE.meta}</span>
              </div>
              <p className="g-doc-header__title">{DOC_SAMPLE.title}</p>
            </div>
          </AspectRatio>
        </div>
      </BrandSection>
    </article>
  );
}
