import { type Manifest, ThemeProvider } from "@jplimack/styles";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import manifestJson from "../../../../packages/styles/manifest.generated.json" with {
  type: "json",
};
import { ComponentPage } from "./component-page.tsx";

const manifest = manifestJson as Manifest;
/** The first import of an examples file (and the chart library) takes seconds in jsdom. */
const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

function componentDoc(slug: string) {
  const component = manifest.components.find((candidate) => candidate.slug === slug);
  if (!component) throw new Error(`no component ${slug} in the manifest`);
  return component;
}

function renderPage(slug: string) {
  return render(
    <ThemeProvider>
      <ComponentPage component={componentDoc(slug)} previewWidth="100%" />
    </ThemeProvider>,
  );
}

/** The example previews only: the playground has a `.g-preview` of its own. */
function previews(): HTMLElement[] {
  const examples = screen.getByRole("region", { name: "Examples" });
  return [...examples.querySelectorAll<HTMLElement>(".g-preview")];
}

describe("component page examples", () => {
  it.each(["button", "line-chart"])(
    "loads the %s examples when the page opens",
    async (slug) => {
      const component = componentDoc(slug);
      render(
        <ThemeProvider>
          <ComponentPage component={component} previewWidth="100%" />
        </ThemeProvider>,
      );
      expect(screen.getAllByText("Loading example…")).toHaveLength(component.examples.length);
      await waitFor(() => expect(screen.queryAllByText("Loading example…")).toHaveLength(0), {
        timeout: FIND_TIMEOUT_MS,
      });
      expect(previews()).toHaveLength(component.examples.length);
      for (const preview of previews()) {
        expect(preview.textContent).not.toContain("Example not found.");
        expect(preview.childElementCount).toBeGreaterThan(0);
      }
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "shows the new component's examples after switching pages",
    async () => {
      const { rerender } = render(
        <ThemeProvider>
          <ComponentPage key="button" component={componentDoc("button")} previewWidth="100%" />
        </ThemeProvider>,
      );
      await within(previews()[0] as HTMLElement).findByRole(
        "button",
        { name: "Solid" },
        { timeout: FIND_TIMEOUT_MS },
      );
      rerender(
        <ThemeProvider>
          <ComponentPage key="dialog" component={componentDoc("dialog")} previewWidth="100%" />
        </ThemeProvider>,
      );
      const trigger = await within(previews()[0] as HTMLElement).findByRole(
        "button",
        { name: "Delete project" },
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(trigger).toBeInTheDocument();
      expect(
        within(previews()[0] as HTMLElement).queryByRole("button", { name: "Solid" }),
      ).toBeNull();
    },
    TEST_TIMEOUT_MS,
  );
});

describe("component page playground", () => {
  it(
    "shows the composed preview and its code for Dialog",
    async () => {
      const { container } = renderPage("dialog");
      const preview = container.querySelector(".g-playground .g-preview") as HTMLElement;
      await within(preview).findByRole(
        "button",
        { name: "Delete project" },
        { timeout: FIND_TIMEOUT_MS },
      );
      const code = container.querySelector(".g-playground .g-code code") as HTMLElement;
      expect(code.textContent?.startsWith("<Dialog>\n  <DialogTrigger")).toBe(true);
      await userEvent.click(screen.getByLabelText("modal"));
      expect(code.textContent).toContain("<Dialog modal={false}>");
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "renders the playground for a component in the charts entry",
    async () => {
      const { container } = renderPage("area-chart");
      await waitFor(
        () => expect(container.querySelector(".g-playground .g-preview svg")).not.toBeNull(),
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(
        container
          .querySelector(".g-playground .g-code code")
          ?.textContent?.startsWith("<AreaChart"),
      ).toBe(true);
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "still renders the playground for a component in the main entry",
    async () => {
      const { container } = renderPage("button");
      const preview = container.querySelector(".g-playground .g-preview") as HTMLElement;
      expect(
        await within(preview).findByRole(
          "button",
          { name: "Save changes" },
          { timeout: FIND_TIMEOUT_MS },
        ),
      ).toBeInTheDocument();
    },
    TEST_TIMEOUT_MS,
  );

  it("keeps the bare-root playground for Button", () => {
    const { container } = renderPage("button");
    expect(container.querySelector(".g-playground .g-code code")?.textContent).toBe(
      "<Button>Save changes</Button>",
    );
  });
});
