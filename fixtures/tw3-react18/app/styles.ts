// Tailwind 3: import order is the cascade order. The library's unlayered build
// goes after Tailwind's reset and before its utilities.
import "./tailwind-base.css";
import "@jplimack/styles/fonts/inter-tight.css";
import "@jplimack/styles/styles.unlayered.css";
import "./globals.css";
