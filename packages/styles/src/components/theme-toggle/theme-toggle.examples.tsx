import { ThemeProvider } from "../../theme/theme-provider.tsx";
import { ThemeToggle } from "./theme-toggle.tsx";

export function Basic() {
  return (
    <ThemeProvider storageKey="jp-example-theme">
      <ThemeToggle />
    </ThemeProvider>
  );
}

export function WithLabels() {
  return (
    <ThemeProvider storageKey="jp-example-theme">
      <ThemeToggle showLabels />
    </ThemeProvider>
  );
}
