import {
  chartsSection,
  installSection,
  MCP_PACKAGE_NAME,
  PACKAGE_NAME,
  packageManagerCommands,
  tokenSteps,
} from "@mcp-src/guide.ts";
import { href } from "../router.ts";
import { CodeBlock, PageHeader, Section } from "../ui.tsx";
import { Blocks, GuideSectionView, Inline, Prose } from "./guide-view.tsx";

const ENTRY_POINTS = [
  { path: PACKAGE_NAME, contents: "Components, hooks, theme helpers and tokens." },
  {
    path: `${PACKAGE_NAME}/charts`,
    contents: "Chart components. Needs `recharts` and `react-is`.",
  },
  {
    path: `${PACKAGE_NAME}/charts/financial`,
    contents: "Financial charts. Needs `lightweight-charts`.",
  },
];

const FIRST_COMPONENT = `import { Button } from "@jplimack/styles";

export default function Page() {
  return <Button>Save changes</Button>;
}`;

/** The registry config and token note, without the single-manager install command. */
const REGISTRY_BLOCKS = installSection.blocks.filter(
  (block) => block.kind !== "code" || block.language === "ini",
);

export function GettingStartedPage() {
  return (
    <article>
      <PageHeader
        eyebrow="Docs"
        title="Getting started"
        lead="Themeable React components and design tokens with light, dark and auto colour schemes built in."
      />
      <Section title="What you get" id="what">
        <Prose>
          {`${PACKAGE_NAME} ships React components, design tokens as CSS custom properties, self-hosted fonts and an MCP server that teaches coding agents the library. Change a few seed variables and every colour, radius and density follows.`}
        </Prose>
        <h3>Entry points</h3>
        <div className="g-table-wrap">
          <table className="g-table">
            <caption>Import paths</caption>
            <thead>
              <tr>
                <th scope="col">Import</th>
                <th scope="col">Contains</th>
              </tr>
            </thead>
            <tbody>
              {ENTRY_POINTS.map((entry) => (
                <tr key={entry.path}>
                  <th scope="row">
                    <code>{entry.path}</code>
                  </th>
                  <td>
                    <Inline text={entry.contents} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Create a GitHub token" id="token">
        <Prose>
          The packages are private, so installing needs a GitHub personal access token (classic)
          with the `read:packages` scope.
        </Prose>
        <Blocks blocks={tokenSteps} />
      </Section>
      <Section title="Install" id="install">
        <Blocks blocks={REGISTRY_BLOCKS} />
        <h3>Package managers</h3>
        {packageManagerCommands.map((entry) => (
          <CodeBlock key={entry.manager} code={entry.command} label={entry.manager} />
        ))}
        <p>
          React 18.2 or newer is required. Next,{" "}
          <a href={href("/docs/project")}>wire up the stylesheet for your setup</a>.
        </p>
      </Section>
      <Section title="Your first component in 60 seconds" id="first">
        <ol className="g-steps">
          <li>Complete the install above.</li>
          <li>
            Add the stylesheet for your setup from{" "}
            <a href={href("/docs/project")}>using it in a project</a>.
          </li>
          <li>Render a component.</li>
        </ol>
        <CodeBlock code={FIRST_COMPONENT} label="app/page.tsx" />
        <p>
          Browse every component, with props and live examples, in the sidebar, or copy a complete
          composition from the <a href={href("/docs/examples")}>examples</a>.
        </p>
      </Section>
      <GuideSectionView section={chartsSection} />
      <Section title="Use it with an AI agent" id="agent">
        <p>
          Run <code>{MCP_PACKAGE_NAME}</code> as an MCP server so your coding agent reads exact
          props instead of guessing. <a href={href("/docs/mcp")}>Connect the MCP server</a>.
        </p>
      </Section>
    </article>
  );
}
