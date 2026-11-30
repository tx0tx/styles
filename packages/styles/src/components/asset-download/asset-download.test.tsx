import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AssetDownload } from "./asset-download.tsx";

const baseProps = {
  href: "/brand/mark.svg",
  filename: "jplimack-mark.svg",
  label: "Mark, for light backgrounds",
  format: "SVG",
  detail: "64 × 64",
};

describe("AssetDownload", () => {
  it("links the file with a download name and describes it", () => {
    render(<AssetDownload {...baseProps} />);
    const link = screen.getByRole("link");
    expect(link.className).toContain("jp-asset-download");
    expect(link.getAttribute("href")).toBe("/brand/mark.svg");
    expect(link.getAttribute("download")).toBe("jplimack-mark.svg");
    expect(link.textContent).toBe("Mark, for light backgroundsSVG64 × 64Download");
  });

  it("translates the action label", () => {
    const { container, unmount } = render(
      <AssetDownload {...baseProps} actionLabel="Télécharger" />,
    );
    expect(container.querySelector(".jp-asset-download__action")?.textContent).toBe("Télécharger");
    expect(screen.queryByText(/Download/)).toBeNull();
    unmount();
    const control = render(<AssetDownload {...baseProps} />);
    expect(control.container.querySelector(".jp-asset-download__action")?.textContent).toBe(
      "Download",
    );
  });

  it("shows a decorative preview only when given", () => {
    const withPreview = render(<AssetDownload {...baseProps} preview={<svg />} />);
    expect(
      withPreview.container
        .querySelector(".jp-asset-download__preview")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(withPreview.container.querySelector(".jp-asset-download__preview svg")).not.toBeNull();
    withPreview.unmount();
    const without = render(<AssetDownload {...baseProps} />);
    expect(without.container.querySelector(".jp-asset-download__preview")).toBeNull();
  });
});
