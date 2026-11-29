import "./styles";
import { ThemeProvider, ThemeScript } from "@jplimack/styles";
import type { ReactNode } from "react";

export const metadata = { title: "Styles fixture" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
