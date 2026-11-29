import "@jplimack/styles/fonts/inter-tight.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@jplimack/styles/styles.css";
import "./gallery.css";
import { ThemeProvider } from "@jplimack/styles";
import { jplimack } from "@jplimack/styles/brand";
import { oklchToHex } from "@styles-src/theme/color.ts";
import { resolveSemantic } from "@styles-src/theme/resolve.ts";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app.tsx";
import { logoSvg } from "./pages/brand-pages.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

/** The favicon is the brand mark, rendered from the same artwork as everything else. */
function setFavicon(): void {
  const mark = jplimack.logos.find((logo) => logo.variant === "mark");
  if (!mark) return;
  const palette = {
    accent: oklchToHex(resolveSemantic("accent", "light")),
    onAccent: oklchToHex(resolveSemantic("accent-fg", "light")),
    ink: oklchToHex(resolveSemantic("fg", "light")),
  };
  const svg = logoSvg(mark, palette);
  const link = document.createElement("link");
  link.rel = "icon";
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  document.head.append(link);
}

const root = document.getElementById("root");
if (!root) throw new Error("missing #root element");
setFavicon();
createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <ThemeEditorProvider>
        <App />
      </ThemeEditorProvider>
    </ThemeProvider>
  </StrictMode>,
);
