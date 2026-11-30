import { jplimack } from "@styles-src/brand/jplimack.ts";
import { SCALARS } from "@styles-src/tokens/definitions.ts";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BrandMotionPage } from "./motion-page.tsx";

function renderPage(): HTMLElement {
  return render(
    <ThemeEditorProvider>
      <BrandMotionPage brand={jplimack} />
    </ThemeEditorProvider>,
  ).container;
}

describe("motion page", () => {
  it("orders the motion sections", () => {
    const container = renderPage();
    expect(
      Array.from(container.querySelectorAll("section.jp-brand-section"), (section) =>
        section.getAttribute("aria-labelledby"),
      ),
    ).toEqual(["motion-rules", "motion-durations", "motion-easing", "motion-reduced"]);
  });

  it.each([
    ["duration-", "motion-durations", 3],
    ["ease-", "motion-easing", 2],
  ] as const)("tables every %s token", (prefix, id, count) => {
    const container = renderPage();
    const names = Object.keys(SCALARS).filter((name) => name.startsWith(prefix));
    const rows = Array.from(
      container.querySelectorAll(`section[aria-labelledby="${id}"] tbody tr`),
    );
    expect(names).toHaveLength(count);
    expect(rows).toHaveLength(names.length);
    names.forEach((name, i) => {
      const text = rows[i]?.textContent ?? "";
      expect(text).toContain(`--jp-${name}`);
      expect(text).toContain(SCALARS[name]?.value);
      expect(text).toContain(SCALARS[name]?.description);
    });
  });

  it("points each demo dot at its token", () => {
    const container = renderPage();
    const dots = (id: string) =>
      Array.from(
        container.querySelectorAll<HTMLElement>(`section[aria-labelledby="${id}"] .g-motion-dot`),
        (dot) => [
          dot.style.getPropertyValue("--g-motion-duration"),
          dot.style.getPropertyValue("--g-motion-ease"),
        ],
      );
    expect(dots("motion-durations")).toEqual([
      ["var(--jp-duration-fast)", "var(--jp-ease-in-out)"],
      ["var(--jp-duration-normal)", "var(--jp-ease-in-out)"],
      ["var(--jp-duration-slow)", "var(--jp-ease-in-out)"],
    ]);
    expect(dots("motion-easing")).toEqual([
      ["var(--jp-duration-slow)", "var(--jp-ease-out)"],
      ["var(--jp-duration-slow)", "var(--jp-ease-in-out)"],
    ]);
  });

  it("plays and resets the demo", async () => {
    const user = userEvent.setup();
    const container = renderPage();
    await user.click(screen.getByRole("button", { name: "Play" }));
    expect(container.querySelector(".g-motion-demo")?.hasAttribute("data-played")).toBe(true);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(container.querySelector(".g-motion-demo")?.hasAttribute("data-played")).toBe(false);
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  });
});
