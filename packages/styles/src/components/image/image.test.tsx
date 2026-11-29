import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Image } from "./image.tsx";

describe("Image", () => {
  it("is lazy by default and carries its alt text", () => {
    render(<Image src="data:image/svg+xml,a" alt="Ridge" />);
    const image = screen.getByRole("img", { name: "Ridge" });
    expect(image.getAttribute("loading")).toBe("lazy");
  });

  it("shows a skeleton until the image loads", () => {
    const { container } = render(<Image src="data:image/svg+xml,a" alt="Ridge" />);
    expect(container.querySelector(".jp-skeleton")).not.toBeNull();
    fireEvent.load(screen.getByRole("img", { name: "Ridge" }));
    expect(container.querySelector(".jp-skeleton")).toBeNull();
  });

  it("can skip the skeleton", () => {
    const { container } = render(<Image src="data:image/svg+xml,a" alt="Ridge" skeleton={false} />);
    expect(container.querySelector(".jp-skeleton")).toBeNull();
  });

  it("swaps to the default fallback, still named by alt, when loading fails", () => {
    const { container } = render(<Image src="data:image/svg+xml,a" alt="Team photo" />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Team photo" })).toBeTruthy();
  });

  it("hides the default fallback of a decorative image", () => {
    const { container } = render(<Image src="data:image/svg+xml,a" alt="" />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("renders a custom fallback", () => {
    const { container } = render(
      <Image src="data:image/svg+xml,a" alt="Team" fallback={<p>Unavailable</p>} />,
    );
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(screen.getByText("Unavailable")).toBeTruthy();
  });

  it("tries again when src changes after a failure", () => {
    const { container, rerender } = render(<Image src="data:image/svg+xml,a" alt="Team" />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    rerender(<Image src="data:image/svg+xml,b" alt="Team" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("data:image/svg+xml,b");
  });
});
