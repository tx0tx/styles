import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BreadcrumbItem, Breadcrumbs, type BreadcrumbsProps } from "./breadcrumbs.tsx";

const PATH = ["Home", "Docs", "Guides", "Deployment", "Docker", "Compose files"];

function Fixture(props: BreadcrumbsProps) {
  return (
    <Breadcrumbs {...props}>
      {PATH.map((label, index) =>
        index === PATH.length - 1 ? (
          <BreadcrumbItem key={label} current>
            {label}
          </BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={label} href={`/${label.toLowerCase()}`}>
            {label}
          </BreadcrumbItem>
        ),
      )}
    </Breadcrumbs>
  );
}

describe("Breadcrumbs collapsing", () => {
  it("shows every item when the path fits within maxItems", () => {
    render(<Fixture maxItems={6} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(PATH.length);
  });

  it("collapses the middle into an ellipsis button when there are more than maxItems", () => {
    render(<Fixture maxItems={4} />);
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Docker" })).toBeInTheDocument();
    expect(screen.getByText("Compose files")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Docs" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Guides" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show hidden pages" })).toBeInTheDocument();
  });

  it("lists the hidden links in order in a popover named by ellipsisLabel", async () => {
    render(<Fixture maxItems={4} ellipsisLabel="Masquées" />);
    await userEvent.click(screen.getByRole("button", { name: "Masquées" }));
    const popover = await screen.findByRole("dialog", { name: "Masquées" });
    const links = within(popover).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["Docs", "Guides", "Deployment"]);
    expect(links[0]).toHaveAttribute("href", "/docs");
  });

  it("honours itemsBeforeCollapse and itemsAfterCollapse", () => {
    render(<Fixture maxItems={3} itemsBeforeCollapse={2} itemsAfterCollapse={1} />);
    expect(screen.getByRole("link", { name: "Docs" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Docker" })).not.toBeInTheDocument();
    expect(screen.getByText("Compose files")).toBeInTheDocument();
  });
});

describe("Breadcrumbs semantics", () => {
  it("renders a named navigation landmark with an ordered list", () => {
    render(<Fixture maxItems={6} aria-label="Fil d'Ariane" />);
    const nav = screen.getByRole("navigation", { name: "Fil d'Ariane" });
    expect(nav.querySelector("ol")).not.toBeNull();
  });

  it("marks the current page and renders it as text, not a link", () => {
    render(<Fixture maxItems={6} />);
    const current = screen.getByText("Compose files");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.tagName).toBe("SPAN");
  });

  it("hides every separator from assistive technology", () => {
    const { container } = render(<Fixture maxItems={6} />);
    const separators = container.querySelectorAll(".jp-breadcrumbs__separator");
    expect(separators.length).toBeGreaterThan(0);
    for (const separator of separators) expect(separator).toHaveAttribute("aria-hidden", "true");
  });

  it("lets a router link replace the anchor through render", () => {
    render(
      <Breadcrumbs>
        <BreadcrumbItem render={<a data-router="true" href="/docs" />}>Docs</BreadcrumbItem>
      </Breadcrumbs>,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("data-router", "true");
  });
});
