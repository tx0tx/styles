// Tailwind 3: import order is the cascade order. The library's unlayered build
// goes after Tailwind's reset and before its utilities.
import "./tailwind-base.css";
import "@tx0tx/styles/fonts/inter-tight.css";
import "@tx0tx/styles/styles.unlayered.css";
import "./globals.css";
