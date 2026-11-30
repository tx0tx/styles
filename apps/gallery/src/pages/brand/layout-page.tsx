import { BrandSection } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { withCustomProperties } from "@styles-src/internal/layout-style.ts";
import {
  BREAKPOINTS,
  SCALARS,
  SPACE_STEPS,
  SPACE_UNIT_REM,
} from "@styles-src/tokens/definitions.ts";
import { PageHeader } from "../../ui.tsx";

const PX_PER_REM = 16;
const spaceName = (step: number) => `space-${String(step).replace(".", "-")}`;
const RADII = Object.entries(SCALARS).filter(([key]) => key.startsWith("radius-"));
const CONTAINERS = Object.entries(SCALARS).filter(([key]) => key.startsWith("container-"));

export function BrandLayoutPage({ brand }: { brand: Brand }) {
  return (
    <article>
      <PageHeader
        eyebrow="Brand book"
        title="Layout and spacing"
        lead="One spacing scale, one radius scale, four container widths."
      />
      {brand.layout && brand.layout.length > 0 ? (
        <BrandSection id="layout-rules" title="Rules">
          <ul className="g-list">
            {brand.layout.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </BrandSection>
      ) : null}
      <BrandSection
        id="layout-spacing"
        title="Spacing"
        description="Every gap is a step of the 4 px scale."
      >
        <div className="g-table-wrap">
          <table className="g-table">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">rem</th>
                <th scope="col">px</th>
                <th scope="col">Size</th>
              </tr>
            </thead>
            <tbody>
              {SPACE_STEPS.map((step) => (
                <tr key={step}>
                  <th scope="row">
                    <code>--jp-{spaceName(step)}</code>
                  </th>
                  <td>{step * SPACE_UNIT_REM}rem</td>
                  <td>{step * SPACE_UNIT_REM * PX_PER_REM}px</td>
                  <td>
                    <span
                      className="g-space-bar"
                      style={withCustomProperties(
                        { "--g-space-bar": `var(--jp-${spaceName(step)})` },
                        undefined,
                      )}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BrandSection>
      <BrandSection
        id="layout-radius"
        title="Radius"
        description="Radii derive from --jp-radius, so a theme changes them all at once; --jp-radius-full stays a pill."
      >
        <div className="g-radius-samples">
          {RADII.map(([key]) => (
            <figure
              key={key}
              className="g-radius-sample"
              style={withCustomProperties({ "--g-radius-sample": `var(--jp-${key})` }, undefined)}
            >
              <figcaption>
                <code>--jp-{key}</code>
              </figcaption>
            </figure>
          ))}
        </div>
      </BrandSection>
      <BrandSection
        id="layout-containers"
        title="Containers and breakpoints"
        description="Media queries cannot read tokens, so breakpoints repeat the container rem values."
      >
        <div className="g-table-wrap">
          <table className="g-table">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">Use</th>
              </tr>
            </thead>
            <tbody>
              {CONTAINERS.map(([key, token]) => (
                <tr key={key}>
                  <th scope="row">
                    <code>--jp-{key}</code>
                  </th>
                  <td>{token.value}</td>
                  <td>{token.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="g-table-wrap">
          <table className="g-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Min width</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(BREAKPOINTS).map(([name, width]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{width}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BrandSection>
    </article>
  );
}
