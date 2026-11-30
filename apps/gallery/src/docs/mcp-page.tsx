import {
  MCP_BIN_NAME,
  MCP_PACKAGE_NAME,
  mcpAuthSection,
  mcpClientSections,
  mcpHttpSection,
  mcpRepoSection,
} from "@mcp-src/guide.ts";
import { PROMPT_DOCS, RESOURCE_DOCS, TOOL_DOCS, TRY_IT_PROMPTS } from "@mcp-src/tool-docs.ts";
import { PageHeader, Section } from "../ui.tsx";
import { Blocks, GuideSectionView, Prose } from "./guide-view.tsx";

export function McpPage() {
  return (
    <article>
      <PageHeader
        eyebrow="Docs"
        title="MCP server"
        lead="Give your coding agent the library's exact props, tokens, examples and brand voice, and let it check its own JSX."
      />
      <Section title="What it does" id="what">
        <Prose>
          {`\`${MCP_PACKAGE_NAME}\` is a Model Context Protocol server that runs on your machine over stdio, or over streamable HTTP with \`--http\` (binary \`${MCP_BIN_NAME}\`). Without it an agent guesses prop names and hard-codes colours. With it the agent reads the same manifest this gallery is built from, so it uses real props, \`var(--jp-*)\` tokens and the brand's wording, and it can run \`styles_validate_usage\` on what it wrote.`}
        </Prose>
      </Section>
      <Section title="Authentication" id="auth">
        <Blocks blocks={mcpAuthSection.blocks} />
      </Section>
      <Section title="Connect your tool" id="connect">
        {mcpClientSections.map((section) => (
          <GuideSectionView key={section.id} section={section} level={3} />
        ))}
        <GuideSectionView section={mcpHttpSection} level={3} />
        <GuideSectionView section={mcpRepoSection} level={3} />
      </Section>
      <Section title="Tools" id="tools">
        <div className="g-table-wrap">
          <table className="g-table">
            <caption>The {TOOL_DOCS.length} tools the server registers</caption>
            <thead>
              <tr>
                <th scope="col">Tool</th>
                <th scope="col">What it is for</th>
                <th scope="col">Example prompt</th>
              </tr>
            </thead>
            <tbody>
              {TOOL_DOCS.map((tool) => (
                <tr key={tool.name}>
                  <th scope="row">
                    <code>{tool.name}</code>
                  </th>
                  <td>{tool.purpose}</td>
                  <td>
                    <q>{tool.examplePrompt}</q>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Resources and prompt" id="resources">
        <div className="g-table-wrap">
          <table className="g-table">
            <caption>Resources</caption>
            <thead>
              <tr>
                <th scope="col">URI</th>
                <th scope="col">Contents</th>
              </tr>
            </thead>
            <tbody>
              {RESOURCE_DOCS.map((resource) => (
                <tr key={resource.uri}>
                  <th scope="row">
                    <code>{resource.uri}</code>
                  </th>
                  <td>{resource.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {PROMPT_DOCS.map((prompt) => (
          <div key={prompt.name}>
            <h3>
              <code>{prompt.name}</code> prompt
            </h3>
            <p>{prompt.purpose}</p>
            <p>
              Argument <code>{prompt.argument}</code>: {prompt.argumentDescription}
            </p>
          </div>
        ))}
      </Section>
      <Section title="Try it" id="try">
        <Prose>Paste one of these into your agent once the server is connected.</Prose>
        <ol className="g-steps">
          {TRY_IT_PROMPTS.map((prompt) => (
            <li key={prompt}>{prompt}</li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
