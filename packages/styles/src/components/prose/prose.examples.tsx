import { Prose } from "./prose.tsx";

export function Article() {
  return (
    <Prose style={{ maxWidth: "40rem" }}>
      <h2>Rolling out the new billing flow</h2>
      <p>
        We moved every workspace to the new billing flow in three stages. The{" "}
        <a href="#changelog">full changelog</a> lists each change, and the notes below cover what to
        check on your side.
      </p>
      <h3>Before you start</h3>
      <ul>
        <li>Confirm the billing contact for each workspace.</li>
        <li>Export invoices older than 12 months.</li>
      </ul>
      <ol>
        <li>
          Open <code>Settings</code> and choose Billing.
        </li>
        <li>Review the upcoming invoice.</li>
      </ol>
      <blockquote>
        <p>Migrating took one afternoon and nothing broke.</p>
      </blockquote>
      <hr />
      <p>
        Press <kbd>Esc</kbd> to leave the review screen.
      </p>
    </Prose>
  );
}

export function WithTableAndCode() {
  return (
    <Prose size="sm" style={{ maxWidth: "40rem" }}>
      <h3>Rate limits</h3>
      <table>
        <caption>Requests per minute by plan</caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col">Limit</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Free</td>
            <td>60</td>
          </tr>
          <tr>
            <td>Team</td>
            <td>600</td>
          </tr>
        </tbody>
      </table>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be keyboard reachable */}
      <pre tabIndex={0}>
        <code>{"curl -H 'Authorization: Bearer $TOKEN' https://api.example.com/v1/projects"}</code>
      </pre>
    </Prose>
  );
}

export function LargeWithImage() {
  return (
    <Prose size="lg" style={{ maxWidth: "40rem" }}>
      <h2>Field notes</h2>
      <p>The dashboard now loads in under a second on a cold cache.</p>
      <img
        alt="Bar chart showing load time falling from four seconds to one"
        width="320"
        height="120"
        src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120'%3E%3Crect width='320' height='120' fill='%23ccc'/%3E%3C/svg%3E"
      />
    </Prose>
  );
}
