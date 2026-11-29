---
id: D-011
title: May frank supersede its ADR-006 (copy-pasted shadcn/ui) with the @jplimack/styles package?
type: approval
state: answered
answer: "No: frank stays out of scope for now and keeps ADR-006; it may integrate later through ConnectRPC, APIs or A2A. The owner, 2026-11-29."
who: user
blocks: [T-0227]
---

## Question
Do you approve a new frank ADR-024 that replaces ADR-006's "shadcn/ui copied into `dashboard/components/ui/`, not consumed as a package" with "the dashboard uses `@jplimack/styles` from GitHub Packages, read by agents through the `@jplimack/styles-mcp` server"?

## Options
- A. **Approve.** frank gets ADR-024 (status Accepted) and ADR-006 becomes "Superseded by ADR-024" for
  its UI-kit clause (Next.js App Router and connect-web stay). T-0227 then T-0220 to T-0226 proceed;
  E-001 can close with frank as the adopting app. ADR-006's reason ("a node_module is opaque to
  agents") is answered by the MCP server, which gives agents exact props, examples and usage rules;
  and frank never actually ran the shadcn CLI (no `components/ui/`, no shadcn dependency, checked
  2026-11-29), so nothing is removed.
- B. **Deny.** frank keeps ADR-006. T-0005's leaves are cancelled and D-002 must be reopened to pick
  another first adopter (D-002's option B or C), which costs a new migration plan.

## Recommendation
A. The ADR's premise is met by the MCP server, there is no shadcn code to migrate away from, and
frank's ADR-020 (all styles in `.css` files, no Tailwind classes in JSX, no inline styles) is easier to
honour with library components than with today's Tailwind-heavy JSX. frank's ADR-019 (D3 for graphs,
no Recharts) is unaffected: the migration uses no chart component.

## What it blocks
T-0227 directly (write ADR-024); through it T-0220 to T-0226, the whole first-adopter chain of
T-0005, and so E-001's "one of the five apps builds and deploys with it".
