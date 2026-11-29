import { ScrollArea } from "./scroll-area.tsx";

const RELEASES = [
  "2.4.0 Faster search and a new billing page",
  "2.3.2 Fixes focus loss in the date picker",
  "2.3.1 Improves contrast in dark mode",
  "2.3.0 Adds keyboard shortcuts to the command menu",
  "2.2.4 Fixes a rare crash when exporting reports",
  "2.2.3 Updates translations for six languages",
  "2.2.0 Introduces workspaces and shared views",
  "2.1.5 Speeds up the first load on slow connections",
];

export function Vertical() {
  return (
    <ScrollArea aria-label="Release history" style={{ blockSize: "10rem", maxInlineSize: "24rem" }}>
      <ul style={{ margin: 0, paddingInlineStart: "1.25rem" }}>
        {RELEASES.map((release) => (
          <li key={release}>{release}</li>
        ))}
      </ul>
    </ScrollArea>
  );
}

export function Horizontal() {
  return (
    <ScrollArea
      orientation="horizontal"
      aria-label="Deployment command"
      style={{ maxInlineSize: "20rem" }}
    >
      <pre style={{ margin: 0 }}>
        <code>pnpm --filter web run build && pnpm --filter web run deploy --prod --verbose</code>
      </pre>
    </ScrollArea>
  );
}

export function Both() {
  return (
    <ScrollArea
      orientation="both"
      aria-label="Quarterly figures"
      style={{ blockSize: "9rem", maxInlineSize: "20rem" }}
    >
      <table style={{ inlineSize: "40rem" }}>
        <thead>
          <tr>
            <th scope="col">Region</th>
            <th scope="col">Q1</th>
            <th scope="col">Q2</th>
            <th scope="col">Q3</th>
            <th scope="col">Q4</th>
          </tr>
        </thead>
        <tbody>
          {["North", "South", "East", "West", "Central", "Overseas"].map((region) => (
            <tr key={region}>
              <th scope="row">{region}</th>
              <td>120</td>
              <td>135</td>
              <td>150</td>
              <td>172</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}
