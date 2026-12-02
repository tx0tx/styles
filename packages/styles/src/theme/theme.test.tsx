import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ThemeToggle } from "../components/theme-toggle/theme-toggle.tsx";
import { CONTRAST_PAIRS, NON_TEXT_CONTRAST_PAIRS } from "../tokens/definitions.ts";
import { contrastRatio } from "./color.ts";
import { checkContrast, createTheme } from "./create-theme.ts";
import { resolveSemantic } from "./resolve.ts";
import { ThemeProvider } from "./theme-provider.tsx";
import { themeScript } from "./theme-script.ts";

describe("default tokens", () => {
  it.each(["light", "dark"] as const)("meet WCAG AA for every required pair in %s", (scheme) => {
    const failures = CONTRAST_PAIRS.map(([foreground, background]) => ({
      pair: `${foreground} on ${background}`,
      ratio: contrastRatio(
        resolveSemantic(foreground, scheme),
        resolveSemantic(background, scheme),
      ),
    })).filter(({ ratio }) => ratio < 4.5);
    expect(failures).toEqual([]);
  });
});

describe("default control tokens", () => {
  const ratio = (scheme: "light" | "dark", foreground: string, background: string) =>
    contrastRatio(resolveSemantic(foreground, scheme), resolveSemantic(background, scheme));

  it.each(["light", "dark"] as const)(
    "draws control borders at 3:1 or more on every surface in %s",
    (scheme) => {
      const surfaces = ["bg", "bg-subtle", "bg-muted", "surface", "surface-raised"];
      const weakest = Math.min(
        ...surfaces.map((surface) => ratio(scheme, "border-strong", surface)),
      );
      expect(weakest).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(["light", "dark"] as const)("keeps placeholder text at 4.5:1 or more in %s", (scheme) => {
    const surfaces = ["bg", "bg-subtle", "surface", "surface-raised"];
    const weakest = Math.min(...surfaces.map((surface) => ratio(scheme, "fg-subtle", surface)));
    expect(weakest).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["light", "dark"] as const)(
    "keeps the focus ring at 3:1 or more on every surface token in %s",
    (scheme) => {
      const failures = NON_TEXT_CONTRAST_PAIRS.filter(([foreground]) => foreground === "ring")
        .map(([foreground, background]) => ({
          pair: `${foreground} on ${background}`,
          ratio: ratio(scheme, foreground, background),
        }))
        .filter((entry) => entry.ratio < 3);
      expect(failures).toEqual([]);
    },
  );

  it("keeps the ring above 3:1 for any accent hue", () => {
    const hues = Array.from({ length: 24 }, (_, index) => index * 15);
    const failing = hues.filter((hue) =>
      checkContrast({ accent: { hue, chroma: 1.3 } }).some((issue) => issue.foreground === "ring"),
    );
    expect(failing).toEqual([]);
  });
});

describe("character tokens", () => {
  it("accepts overrides for character tokens and typed font options", () => {
    const theme = createTheme({
      name: "swiss",
      fonts: { heading: "Inter Tight", numeric: "monospace" },
      tokens: { "weight-heading": "800", "case-label": "uppercase", "rule-width": "3px" },
    });
    expect(theme.style).toMatchObject({
      "--jp-font-heading": "Inter Tight",
      "--jp-font-numeric": "monospace",
      "--jp-weight-heading": "800",
      "--jp-case-label": "uppercase",
      "--jp-rule-width": "3px",
    });
  });
});

describe("contrastRatio", () => {
  it("scores black on white as 21", () => {
    expect(contrastRatio({ l: 0, c: 0, h: 0 }, { l: 1, c: 0, h: 0 })).toBeCloseTo(21, 0);
  });
});

describe("createTheme", () => {
  it("emits only the variables that were overridden", () => {
    const theme = createTheme({ name: "acme", hues: { accent: { hue: 150 } }, radius: "1rem" });
    expect(theme.className).toBe("jp-theme-acme");
    expect(theme.style).toEqual({ "--jp-accent-hue": "150", "--jp-radius": "1rem" });
    expect(theme.css).toBe(
      ".jp-theme-acme,\n.jp-theme-acme :where([data-theme], .light, .dark) {\n  --jp-accent-hue: 150;\n  --jp-radius: 1rem;\n}\n",
    );
  });

  it("turns a light/dark token override into light-dark()", () => {
    const theme = createTheme({
      name: "duo",
      tokens: { "color-bg": { light: "#fff", dark: "#000" } },
    });
    expect(theme.style["--jp-color-bg"]).toBe("light-dark(#fff, #000)");
  });

  it("keeps every required pair at AA for any accent hue", () => {
    const hues = Array.from({ length: 24 }, (_, index) => index * 15);
    const failing = hues.filter(
      (hue) => checkContrast({ accent: { hue, chroma: 1.3 } }).length > 0,
    );
    expect(failing).toEqual([]);
  });

  it("reports a hex override that breaks contrast", () => {
    const theme = createTheme({ name: "loud", tokens: { "color-accent": "#ffee00" } });
    expect(theme.contrastIssues).toContainEqual(
      expect.objectContaining({ scheme: "light", foreground: "accent-fg", background: "accent" }),
    );
  });

  it("throws in strict mode when contrast fails", () => {
    expect(() =>
      createTheme({ name: "loud", strict: true, tokens: { "color-accent": "#ffee00" } }),
    ).toThrow(/fails WCAG AA/);
  });

  it.each([
    ["a value that closes the rule", { radius: "1rem; } body { display: none } .x {" }],
    ["a value that closes a style element", { fonts: { sans: "</style>" } }],
    ["a comment opener", { tokens: { "color-bg": "red /* " } }],
    ["a variable name carrying a declaration", { vars: { "--x: red; color": "blue" } }],
  ] as const)("rejects %s", (_label, options) => {
    expect(() => createTheme({ name: "hostile", ...options })).toThrow();
  });

  it("rejects names that are not valid class fragments", () => {
    expect(() => createTheme({ name: "Not Valid" })).toThrow(/lowercase/);
  });
});

describe("themeScript", () => {
  it("escapes a storage key that tries to close the script element", () => {
    expect(themeScript("</script><script>alert(1)")).not.toContain("</script>");
  });

  it("applies a saved mode to the document", () => {
    window.localStorage.setItem("jp-theme", "dark");
    // biome-ignore lint/security/noGlobalEval: executing the generated inline script is the behaviour under test
    window.eval(themeScript());
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });
});

describe("themeScript default mode", () => {
  it("applies the default mode when nothing is saved", () => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    // biome-ignore lint/security/noGlobalEval: executing the generated inline script is the behaviour under test
    window.eval(themeScript("jp-theme", "dark"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("lets a saved auto choice win over the default mode", () => {
    window.localStorage.setItem("jp-theme", "auto");
    document.documentElement.removeAttribute("data-theme");
    // biome-ignore lint/security/noGlobalEval: executing the generated inline script is the behaviour under test
    window.eval(themeScript("jp-theme", "dark"));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
  });

  it("falls back to the default mode when the saved value is not a mode", () => {
    window.localStorage.setItem("jp-theme", "system");
    document.documentElement.removeAttribute("data-theme");
    // biome-ignore lint/security/noGlobalEval: executing the generated inline script is the behaviour under test
    window.eval(themeScript("jp-theme", "dark"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("sets no attribute for an unknown saved value when the default is auto", () => {
    window.localStorage.setItem("jp-theme", "system");
    document.documentElement.removeAttribute("data-theme");
    // biome-ignore lint/security/noGlobalEval: executing the generated inline script is the behaviour under test
    window.eval(themeScript("jp-theme", "auto"));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
  });
});

describe("ThemeProvider", () => {
  it("starts in auto with no attribute, so the system preference applies", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("applies and remembers an explicit choice", async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(window.localStorage.getItem("jp-theme")).toBe("dark");
  });

  it("returns to the system preference when auto is chosen", async () => {
    window.localStorage.setItem("jp-theme", "light");
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "System" }));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(window.localStorage.getItem("jp-theme")).toBe("auto");
  });

  it("uses the default mode until the visitor chooses", () => {
    render(
      <ThemeProvider defaultMode="dark">
        <ThemeToggle />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  it("lets the visitor pick the system setting over a non-auto default", async () => {
    render(
      <ThemeProvider defaultMode="dark">
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "System" }));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("remembers the choice under a custom storage key", async () => {
    render(
      <ThemeProvider storageKey="acme-mode">
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(window.localStorage.getItem("acme-mode")).toBe("light");
  });
});
