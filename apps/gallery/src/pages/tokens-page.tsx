import { Input, type TokenRecord } from "@jplimack/styles";
import tokens from "@jplimack/styles/tokens.json";
import { useState } from "react";
import { PageHeader } from "../ui.tsx";

const COLOR_GROUPS = /^(color|chart|ramp-)/;

export function TokensPage({
  initialQuery = "",
}: {
  /** Filter text the page starts with, from the route's `q` parameter. */
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const needle = query.trim().toLowerCase();
  const visible = (tokens as TokenRecord[]).filter(
    (token) =>
      needle === "" ||
      token.name.includes(needle) ||
      token.group.includes(needle) ||
      token.description.toLowerCase().includes(needle),
  );
  return (
    <article>
      <PageHeader
        eyebrow="Foundations"
        title="Tokens"
        lead="Every value the components use. Override any of them at :root or on any element to retheme that subtree."
      />
      <div className="g-toolbar">
        <Input
          type="search"
          aria-label="Filter tokens"
          placeholder="Filter by name, group or purpose"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span className="g-meta" role="status">
          {visible.length} of {tokens.length} tokens
        </span>
      </div>
      <div className="g-table-wrap">
        <table className="g-table">
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Tier</th>
              <th scope="col">Value</th>
              <th scope="col">Purpose</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((token) => (
              <tr key={token.name}>
                <th scope="row">
                  {COLOR_GROUPS.test(token.group) ? (
                    <span className="g-chip" style={{ background: `var(${token.cssVar})` }} />
                  ) : null}
                  <code>{token.cssVar}</code>
                </th>
                <td>{token.tier}</td>
                <td>
                  <code>{token.value}</code>
                </td>
                <td>{token.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
