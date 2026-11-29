import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@jplimack/styles";
import type { Brand, BrandLogo, LogoPalette } from "@jplimack/styles/brand";
import {
  CONTRAST_PAIRS,
  HUES,
  type HueName,
  RAMP_STEPS,
  TYPE_SCALE,
} from "@jplimack/styles/tokens";
import { contrastRatio, oklchToHex } from "@styles-src/theme/color.ts";
import {
  type HueOverrides,
  resolveChart,
  resolveRamp,
  resolveSemantic,
  type Scheme,
} from "@styles-src/theme/resolve.ts";
import { CHART_COLORS } from "@styles-src/tokens/definitions.ts";
import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useThemeEditor } from "../theme-state.tsx";
import { DoDont, PageHeader, Section } from "../ui.tsx";

const SCHEMES: readonly Scheme[] = ["light", "dark"];
const PNG_EXPORT_HEIGHT = 512;
/** Long enough for the browser to start the download before the URL is released. */
const DOWNLOAD_URL_LIFETIME_MS = 10_000;
const WCAG_AA = 4.5;
const WCAG_AAA = 7;

function useHueOverrides(): HueOverrides {
  const { options } = useThemeEditor();
  return options.hues ?? {};
}

/** Concrete colours for exported files, which cannot read CSS variables. */
function exportPalette(scheme: Scheme, hues: HueOverrides): LogoPalette {
  return {
    accent: oklchToHex(resolveSemantic("accent", scheme, hues)),
    onAccent: oklchToHex(resolveSemantic("accent-fg", scheme, hues)),
    ink: oklchToHex(resolveSemantic("fg", scheme, hues)),
  };
}

export function logoSvg(logo: BrandLogo, palette: LogoPalette): string {
  return renderToStaticMarkup(createElement(logo.Artwork, { palette }));
}

function download(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_LIFETIME_MS);
}

async function svgToPng(svg: string): Promise<Blob> {
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.height = PNG_EXPORT_HEIGHT;
    canvas.width = Math.round((image.naturalWidth / image.naturalHeight) * PNG_EXPORT_HEIGHT);
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("PNG export failed"))),
        "image/png",
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

function PlaceholderNotice({ brand }: { brand: Brand }) {
  if (!brand.placeholder) return null;
  return (
    <p className="g-notice" role="note">
      <Badge tone="warning">Placeholder</Badge>
      The logo artwork and brand copy are stand-ins. Replace them in{" "}
      <code>packages/styles/src/brand/</code> and this book regenerates.
    </p>
  );
}

export function BrandOverview({ brand }: { brand: Brand }) {
  const primary = brand.logos.find((logo) => logo.variant === "primary") ?? brand.logos[0];
  return (
    <article>
      <div className="g-brand-hero">
        <h1 className="g-brand-hero__title">
          {primary ? (
            <primary.Artwork height="4rem" role="img" aria-label={brand.name} />
          ) : (
            brand.name
          )}
        </h1>
        <p className="g-brand-hero__tagline">{brand.tagline}</p>
      </div>
      <PlaceholderNotice brand={brand} />
      <Section title="Our story" id="story">
        <p className="g-lead">{brand.story}</p>
      </Section>
      <Section title="Values" id="values">
        <div className="g-grid-2">
          {brand.values.map((value) => (
            <Card key={value.title}>
              <CardHeader>
                <CardTitle>{value.title}</CardTitle>
                <CardDescription>{value.description}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </div>
      </Section>
    </article>
  );
}

export function BrandLogoPage({ brand }: { brand: Brand }) {
  const hues = useHueOverrides();
  const slug = brand.name.toLowerCase();
  const [exportError, setExportError] = useState<string>();
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Logo"
        lead="One mark, three versions. Pick the largest that fits the space."
      />
      <PlaceholderNotice brand={brand} />
      {exportError ? (
        <p className="g-notice" role="alert">
          {exportError}
        </p>
      ) : null}
      {brand.logos.map((logo) => (
        <Section key={logo.variant} title={logo.label} id={`logo-${logo.variant}`}>
          <p>{logo.usage}</p>
          <div className="g-grid-2">
            {SCHEMES.map((scheme) => (
              <div key={scheme} className="g-logo-tile" data-theme={scheme}>
                <logo.Artwork
                  height="3.5rem"
                  role="img"
                  aria-label={`${brand.name} ${logo.label}, ${scheme}`}
                />
                <span className="g-logo-tile__label">On {scheme}</span>
              </div>
            ))}
          </div>
          <div className="g-actions">
            <span className="g-meta">Minimum width {logo.minWidth}px</span>
            {SCHEMES.map((scheme) => (
              <Button
                key={scheme}
                size="sm"
                variant="outline"
                tone="neutral"
                onClick={() =>
                  download(
                    `${slug}-${logo.variant}-${scheme}.svg`,
                    new Blob([logoSvg(logo, exportPalette(scheme, hues))], {
                      type: "image/svg+xml",
                    }),
                  )
                }
              >
                SVG for {scheme}
              </Button>
            ))}
            <Button
              size="sm"
              variant="outline"
              tone="neutral"
              onClick={async () => {
                setExportError(undefined);
                try {
                  download(
                    `${slug}-${logo.variant}.png`,
                    await svgToPng(logoSvg(logo, exportPalette("light", hues))),
                  );
                } catch (error) {
                  setExportError(
                    `Could not export ${logo.label} as PNG: ${(error as Error).message}`,
                  );
                }
              }}
            >
              PNG
            </Button>
          </div>
        </Section>
      ))}
      <Section title="Clear space" id="clear-space">
        <p>{brand.logoRules.clearSpace}</p>
        <div className="g-clear-space">
          {brand.logos[0] ? (
            <div className="g-clear-space__zone">
              {createElement(brand.logos[0].Artwork, { height: "3rem", "aria-hidden": true })}
            </div>
          ) : null}
        </div>
      </Section>
      <Section title="Misuse" id="misuse">
        <div className="g-grid-2">
          {brand.logoRules.misuse.map((rule) => (
            <DoDont key={rule} kind="dont">
              {rule}
            </DoDont>
          ))}
        </div>
      </Section>
    </article>
  );
}

function Swatch({ color, label, detail }: { color: string; label: string; detail: string }) {
  return (
    <div className="g-swatch">
      <div className="g-swatch__chip" style={{ background: color }} />
      <div className="g-swatch__label">{label}</div>
      <code className="g-swatch__detail">{detail}</code>
    </div>
  );
}

export function BrandColourPage({ brand }: { brand: Brand }) {
  const hues = useHueOverrides();
  const { theme } = useThemeEditor();
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Colour"
        lead="Every colour is a token with a light and a dark value. Values below follow the theme editor."
      />
      <Section title="Brand colours" id="brand-colours">
        <div className="g-table-wrap">
          <table className="g-table">
            <thead>
              <tr>
                <th scope="col">Colour</th>
                <th scope="col">Token</th>
                <th scope="col">Light</th>
                <th scope="col">Dark</th>
                <th scope="col">Use</th>
              </tr>
            </thead>
            <tbody>
              {brand.colors.map((color) => {
                const name = color.token.replace(/^color-/, "");
                return (
                  <tr key={color.token}>
                    <th scope="row">
                      <span className="g-chip" style={{ background: `var(--jp-${color.token})` }} />
                      {color.name}
                    </th>
                    <td>
                      <code>--jp-{color.token}</code>
                    </td>
                    {SCHEMES.map((scheme) => (
                      <td key={scheme}>
                        <code>{oklchToHex(resolveSemantic(name, scheme, hues))}</code>
                      </td>
                    ))}
                    <td>{color.usage}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Ramps" id="ramps">
        <p>
          Each ramp is generated from one hue. Change <code>--jp-accent-hue</code> and all twelve
          steps follow. The accent ramp colours selection and the focus ring; the neutral ramp has
          its own lightness steps, tuned for warm paper and ink.
        </p>
        {(Object.keys(HUES) as HueName[]).map((hue) => (
          <div key={hue} className="g-ramp">
            <h3>{hue}</h3>
            <div className="g-ramp__steps">
              {RAMP_STEPS.map((step) => (
                <Swatch
                  key={step}
                  color={`var(--jp-${hue}-${step})`}
                  label={String(step)}
                  detail={oklchToHex(resolveRamp(`${hue}-${step}`, hues))}
                />
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Contrast" id="contrast">
        <p>
          Text and background pairs the components rely on, scored against WCAG. All must reach AA (
          {WCAG_AA}:1).
          {theme.contrastIssues.length === 0 ? " Every pair passes with the current theme." : ""}
        </p>
        <div className="g-table-wrap">
          <table className="g-table">
            <thead>
              <tr>
                <th scope="col">Text on background</th>
                {SCHEMES.map((scheme) => (
                  <th key={scheme} scope="col">
                    {scheme}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONTRAST_PAIRS.map(([foreground, background]) => (
                <tr key={`${foreground}-${background}`}>
                  <th scope="row">
                    <span
                      className="g-contrast-sample"
                      style={{
                        color: `var(--jp-color-${foreground})`,
                        background: `var(--jp-color-${background})`,
                      }}
                    >
                      Aa
                    </span>
                    <code>{foreground}</code> on <code>{background}</code>
                  </th>
                  {SCHEMES.map((scheme) => {
                    const ratio = contrastRatio(
                      resolveSemantic(foreground, scheme, hues),
                      resolveSemantic(background, scheme, hues),
                    );
                    return (
                      <td key={scheme}>
                        {ratio.toFixed(2)}:1{" "}
                        <Badge size="sm" tone={ratio >= WCAG_AA ? "success" : "danger"}>
                          {ratio >= WCAG_AAA ? "AAA" : ratio >= WCAG_AA ? "AA" : "Fail"}
                        </Badge>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Chart palette" id="chart-palette">
        <p>
          Eight categorical colours, ordered so neighbours stay distinguishable. Use them in order.
        </p>
        <div className="g-ramp__steps">
          {CHART_COLORS.map((_, index) => (
            <Swatch
              key={index}
              color={`var(--jp-chart-${index + 1})`}
              label={`chart-${index + 1}`}
              detail={oklchToHex(resolveChart(index, "light"))}
            />
          ))}
        </div>
      </Section>
    </article>
  );
}

export function BrandTypographyPage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Typography"
        lead="Three roles, one scale. Swap a font by overriding its token."
      />
      <Section title="Typefaces" id="typefaces">
        {brand.typography.map((face) => (
          <div key={face.role} className="g-specimen">
            <div className="g-specimen__meta">
              <Badge>{face.role}</Badge>
              <strong>{face.name}</strong>
              <code>--jp-{face.token}</code>
            </div>
            <p
              className="g-specimen__sample"
              data-role={face.role}
              style={{ fontFamily: `var(--jp-${face.token})` }}
            >
              {face.specimen}
            </p>
            <p className="g-meta">{face.usage}</p>
          </div>
        ))}
      </Section>
      <Section title="Scale" id="scale">
        <div className="g-table-wrap">
          <table className="g-table">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Size / line height</th>
                <th scope="col">Sample</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(TYPE_SCALE)
                .reverse()
                .map(([name, [size, lineHeight]]) => (
                  <tr key={name}>
                    <th scope="row">
                      <code>--jp-text-{name}</code>
                    </th>
                    <td>
                      {size} / {lineHeight}
                    </td>
                    <td>
                      <span
                        className="g-scale-sample"
                        style={{
                          fontSize: `var(--jp-text-${name})`,
                          lineHeight: `var(--jp-leading-${name})`,
                        }}
                      >
                        {brand.name}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Section>
    </article>
  );
}

export function BrandVoicePage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader eyebrow="Brand book" title="Voice and tone" lead={brand.voice.summary} />
      <Section title="Principles" id="principles">
        {brand.voice.principles.map((principle) => (
          <div key={principle.title} className="g-principle">
            <h3>{principle.title}</h3>
            <p>{principle.description}</p>
            <div className="g-grid-2">
              <DoDont kind="do">{principle.do}</DoDont>
              <DoDont kind="dont">{principle.dont}</DoDont>
            </div>
          </div>
        ))}
      </Section>
      <Section title="Vocabulary" id="vocabulary">
        <div className="g-grid-2">
          <DoDont kind="do">{brand.voice.vocabulary.prefer.join(" · ")}</DoDont>
          <DoDont kind="dont">{brand.voice.vocabulary.avoid.join(" · ")}</DoDont>
        </div>
      </Section>
    </article>
  );
}

export function BrandGuidelinesPage({ brand }: { brand: Brand }) {
  const groups = [
    { title: "Iconography", items: brand.iconography },
    { title: "Imagery", items: brand.imagery },
    { title: "Motion", items: brand.motion },
  ];
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Icons, imagery and motion"
        lead="The rules that keep everything else consistent."
      />
      {groups.map((group) => (
        <Section key={group.title} title={group.title} id={group.title.toLowerCase()}>
          <ul className="g-list">
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>
      ))}
    </article>
  );
}
