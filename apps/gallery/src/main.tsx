import "@jplimack/styles/fonts/inter-tight.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@jplimack/styles/styles.css";
import "@jplimack/styles/charts.css";
import "@jplimack/styles/marketing.css";
import "./gallery.css";
import { className as themeClass } from "virtual:jp-theme";
import { ThemeProvider } from "@jplimack/styles";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

if (themeClass) document.documentElement.classList.add(themeClass);
const root = document.getElementById("root");
if (!root) throw new Error("missing #root element");
createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <ThemeEditorProvider>
        <App />
      </ThemeEditorProvider>
    </ThemeProvider>
  </StrictMode>,
);
void import("./favicon.ts").then(({ setFavicon }) => setFavicon());
