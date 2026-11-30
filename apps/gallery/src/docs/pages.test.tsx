import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../../tools/axe.ts";
import { ExamplesPage } from "./examples-page.tsx";
import { GettingStartedPage } from "./getting-started-page.tsx";
import { McpPage } from "./mcp-page.tsx";
import { ProjectPage } from "./project-page.tsx";
import { ThemingPage } from "./theming-page.tsx";

const PAGES = [
  ["getting started", GettingStartedPage],
  ["using it in a project", ProjectPage],
  ["theming", ThemingPage],
  ["examples", ExamplesPage],
  ["MCP server", McpPage],
] as const;

it("the project page explains icons", () => {
  expect(renderToString(<ProjectPage />)).toContain('<h2 id="guide-icons">Icons</h2>');
});

describe.each(PAGES)("%s page", (_name, Page) => {
  it("renders on the server", () => {
    expect(renderToString(<Page />)).toContain("<h1>");
  });

  it("has one h1 and no accessibility violations", async () => {
    const { container } = render(<Page />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });
});

it("the MCP page documents streamable HTTP", () => {
  const html = renderToString(<McpPage />);
  const connect = html.indexOf("Connect your tool");
  const http = html.indexOf('<h3 id="guide-http">Streamable HTTP</h3>');
  expect(connect).not.toBe(-1);
  expect(http).toBeGreaterThan(connect);
  expect(http).toBeLessThan(html.indexOf('id="guide-repo-config"'));
  expect(html).toContain("over stdio, or over streamable HTTP with <code>--http</code>");
});
