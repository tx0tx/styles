import { PlusIcon } from "lucide-react";
import { VisuallyHidden } from "./visually-hidden.tsx";

export function IconLink() {
  return (
    <a href="/projects/new" style={{ display: "inline-flex", fontSize: "1.5rem" }}>
      <PlusIcon size="1em" aria-hidden />
      <VisuallyHidden>Create a new project</VisuallyHidden>
    </a>
  );
}

export function TableCaption() {
  return (
    <table>
      <caption>
        <VisuallyHidden>Open pull requests by repository</VisuallyHidden>
      </caption>
      <thead>
        <tr>
          <th scope="col">Repository</th>
          <th scope="col">Open</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">styles</th>
          <td>4</td>
        </tr>
        <tr>
          <th scope="row">gallery</th>
          <td>1</td>
        </tr>
      </tbody>
    </table>
  );
}

export function Heading() {
  return (
    <nav aria-labelledby="footer-nav-heading">
      <h2 id="footer-nav-heading">
        <VisuallyHidden>Footer navigation</VisuallyHidden>
      </h2>
      <ul style={{ display: "flex", gap: "1rem", margin: 0, padding: 0, listStyle: "none" }}>
        <li>
          <a href="/privacy">Privacy</a>
        </li>
        <li>
          <a href="/terms">Terms</a>
        </li>
      </ul>
    </nav>
  );
}
