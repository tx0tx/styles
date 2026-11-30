---
id: T-0308
title: Add the sign-in page recipe
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: [T-0303, T-0305]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/sign-in.recipe.tsx, packages/styles/src/recipes/sign-in.test.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304]
derived_from: "the page-recipes draft of E-004 ('and more': an authentication page); ADR-0004, the manifest drives the gallery, the MCP server and the generated tests"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303, T-0305]
---

## Outcome
An agent can start a full sign-in page (brand, form, validation and recovery links) from a tested recipe.

## Out of scope
- Sign-up, password reset and two-factor pages: not planned.
- The gallery docs example `apps/gallery/src/docs/examples/sign-in-form.tsx` stays as it is; this recipe wraps the same form pattern in a whole page.
- Previews that nest the recipe's `<main>` inside the gallery's own `<main>`: a gallery concern, not tested by this task.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `sign-in`, title "Sign in", and its `components` include `Card`, `Form`, `Field`, `Input`, `Checkbox`, `Button`, `Link` and `Logo`.
- AC2. Given the generated suites, then the recipe renders on the server, on the client with zero axe violations, imports only public entry points, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, when the form is submitted empty (user-event click on the "Sign in" button), then the error summary (`role="alert"`) contains "Enter your email address" and "Enter your password", and the Email input has `aria-invalid="true"`. Positive control: after typing `ada@example.com` and `correct horse` and clicking "Sign in" again, the same render has no `role="alert"` element and the `role="status"` element reads "Signed in." (the same submit handler ran and cleared the errors).
- AC4. Given the rendered recipe, when the email `ada.example.com` (no `@`) and the password `correct horse` are submitted, then the error summary contains "Enter an email address like name@example.com" and does not contain "Enter your password". Positive control: the summary is present (`getByRole("alert")` finds it), so the absence is read from a rendered summary.

## Cases not decided here
None: the validation rules are fixed in the recipe (empty email, email without `@`, empty password); any non-empty password is accepted.

## Tests to write first
- AC1: in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`), add the row `"sign-in": ["Card", "Form", "Field", "Input", "Checkbox", "Button", "Link", "Logo"],` to `EXPECTED_COMPONENTS`. The existing per-recipe test "uses at least its expected components" then asserts `recipe.components` contains each of the eight names. Fails before: "recipes > has an expected-components row for every recipe" compares the sorted keys `["settings", "sign-in"]` with the manifest slugs `["settings"]`.
- AC2: no new test. The existing `describe.each(manifest.recipes)` cases in `recipes.test.tsx` ("renders on the server", "renders on the client without accessibility violations" with `axeViolations(container)` equal to `[]`, "imports only public entry points") and in `packages/mcp/src/recipes.test.ts` ("passes styles_validate_usage": `issues` and `unparsed` equal `[]`, `checked` non-empty) gain a `recipe sign-in` entry. Fails before: no such case exists, and the AC1 row fails as above.
- AC3: new file `packages/styles/src/recipes/sign-in.test.tsx`, test "sign-in lists both missing fields on an empty submit": after `user.click` on the "Sign in" button, `screen.getByRole("alert").textContent` contains `"Enter your email address"` and `"Enter your password"`; `screen.getByRole("textbox", { name: "Email" })` has `aria-invalid` equal to `"true"` (by role, because the label's text also holds the hidden required marker); then after typing `ada@example.com` and `correct horse` (password field by `getByLabelText(/^Password/)`) and clicking again, `screen.queryByRole("alert")` is `null` and `screen.getByRole("status").textContent` is `"Signed in."`. Fails before: the import `./sign-in.recipe.tsx` does not resolve.
- AC4: same file, test "sign-in rejects an email without @": after typing `ada.example.com` and `correct horse` and clicking "Sign in", `screen.getByRole("alert").textContent` contains `"Enter an email address like name@example.com"` and does not contain `"Enter your password"`. Fails before: the same unresolved import.

## Provides
- `packages/styles/src/recipes/sign-in.recipe.tsx` exporting `SignInPage`; entry `{ slug: "sign-in", title: "Sign in", description: "A centred sign-in page with validation on submit, an error summary and recovery links." }`.

## Relies on
- T-0303: recipe convention, `recipes.meta.ts`, `EXPECTED_COMPONENTS`, the generated suites in `recipes.test.tsx` and `packages/mcp/src/recipes.test.ts`.
- T-0305: the gallery route `#/docs/recipes/<slug>`, for the browser check.

## Contract
None: manifest data only.

## Measurement
- Gallery first load (`make gallery-budget`, gzip bytes of initial JavaScript): before 899_682 on the wave-4 tree (commit 7cf2774); with this recipe alone 900_560 (+878); with all four wave-5 recipes 908_882. Budget 910_000 (T-0437, unchanged by this task). Initial CSS stays 44_353 of 60_000.
- Eval gate: None: no eval applies to a UI recipe.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the recipe holds no data beyond its labels.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0303's `settings.recipe.tsx`, with the form wiring of `apps/gallery/src/docs/examples/sign-in-form.tsx`.
- Pre-flight 2026-11-30 on a copy of commit 7cf2774 with all four wave-5 recipes applied exactly as written: `make generate` (sign-in `components` = Button, Card, Checkbox, Container, Field, Form, Heading, Input, Link, Logo, Stack, Text), `make typecheck`, `make test FILTER=recipes` (51 tests, including both tests below), `make test` (2451 tests), `make examples-check`, `make pack-check` and `make gallery-budget` passed. `make lint`, `make test-react18` and the browser check were not run.
- Changed in pre-flight: tests moved to their own file; test names corrected to the ones T-0303 built; the recipe is written out in full.

## Merge notes
T-0306 (dashboard), T-0307 (landing-page), T-0308 (sign-in) and T-0309 (resource-list) are built in parallel worktrees. Each one's recipe file and test file are new and private to it; the only shared hand-edited files are `recipes.meta.ts` and the `EXPECTED_COMPONENTS` table in `recipes.test.tsx`, plus the generated `manifest.generated.json`.
- This task inserts its `recipes.meta.ts` entry directly after the `settings` entry (after its closing `  },` and before `] satisfies RecipeMeta[];`), and its `EXPECTED_COMPONENTS` row directly after the line `  settings: ["Card", "Field", "PageHeader", "Switch"],`. Order has no effect on behaviour: `tools/manifest.ts` sorts `manifest.recipes` by slug, and the test sorts the table's keys.
- dashboard, landing-page and resource-list all insert directly before `settings`, so git reports a conflict in those two places when the second and third of them merge. The lead resolves it by keeping every side's entry and row, in slug order (dashboard, landing-page, resource-list, settings, sign-in).
- `manifest.generated.json` is never merged by hand: the lead takes either side, runs `make generate`, then `make test FILTER=recipes` and `make gallery-budget` on the merged tree (pre-flight, all four merged: 51 recipe tests pass and the first load is 908_882 of 910_000 bytes).

## Build notes
1. Create `packages/styles/src/recipes/sign-in.recipe.tsx` with exactly this content (verified in pre-flight; no `"use client"` directive, per T-0303):
```tsx
import { useState } from "react";
import { Button } from "../components/button/button.tsx";
import { Card, CardContent } from "../components/card/card.tsx";
import { Checkbox } from "../components/checkbox/checkbox.tsx";
import { Container } from "../components/container/container.tsx";
import { Field, FieldError, FieldLabel } from "../components/field/field.tsx";
import { Form, FormErrorSummary } from "../components/form/form.tsx";
import { Heading } from "../components/heading/heading.tsx";
import { Input } from "../components/input/input.tsx";
import { Link } from "../components/link/link.tsx";
import { Logo } from "../components/logo/logo.tsx";
import { Stack } from "../components/stack/stack.tsx";
import { Text } from "../components/text/text.tsx";

const LABELS = { email: "Email", password: "Password" };

export function SignInPage() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signedIn, setSignedIn] = useState(false);

  return (
    <main>
      <Container size="sm">
        <Stack gap="6">
          <Logo />
          <Heading level={1}>Sign in to Quill</Heading>
          <Card>
            <CardContent>
              <Form
                noValidate
                errors={errors}
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const email = String(data.get("email") ?? "");
                  const password = String(data.get("password") ?? "");
                  const next: Record<string, string> = {};
                  if (email === "") next.email = "Enter your email address";
                  else if (!email.includes("@"))
                    next.email = "Enter an email address like name@example.com";
                  if (password === "") next.password = "Enter your password";
                  setErrors(next);
                  setSignedIn(Object.keys(next).length === 0);
                }}
              >
                <FormErrorSummary labels={LABELS} />
                <Field name="email" required>
                  {(control) => (
                    <>
                      <FieldLabel>Email</FieldLabel>
                      <Input name="email" type="email" autoComplete="email" {...control} />
                      <FieldError />
                    </>
                  )}
                </Field>
                <Field name="password" required>
                  {(control) => (
                    <>
                      <FieldLabel>Password</FieldLabel>
                      <Input
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        {...control}
                      />
                      <FieldError />
                    </>
                  )}
                </Field>
                <Link href="/forgot-password">Forgot your password?</Link>
                <Checkbox name="remember">Keep me signed in</Checkbox>
                <Button type="submit" fullWidth>
                  Sign in
                </Button>
                <Text role="status">{signedIn ? "Signed in." : null}</Text>
              </Form>
            </CardContent>
          </Card>
          <Text>
            New to Quill? <Link href="/sign-up">Create an account</Link>
          </Text>
        </Stack>
      </Container>
    </main>
  );
}
```
2. In `packages/styles/src/recipes/recipes.meta.ts`, insert directly after the `settings` entry, before `] satisfies RecipeMeta[];`:
```ts
  {
    slug: "sign-in",
    title: "Sign in",
    description:
      "A centred sign-in page with validation on submit, an error summary and recovery links.",
  },
```
3. In `packages/styles/src/recipes/recipes.test.tsx`, insert the AC1 row directly after the `settings` row of `EXPECTED_COMPONENTS`. Change nothing else in that file.
4. Create `packages/styles/src/recipes/sign-in.test.tsx` with exactly this content:
```tsx
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { expect, it } from "vitest";
import { SignInPage } from "./sign-in.recipe.tsx";

it("sign-in lists both missing fields on an empty submit", async () => {
  const user = userEvent.setup();
  render(<SignInPage />);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  const summary = screen.getByRole("alert");
  expect(summary.textContent).toContain("Enter your email address");
  expect(summary.textContent).toContain("Enter your password");
  const email = screen.getByRole("textbox", { name: "Email" });
  expect(email.getAttribute("aria-invalid")).toBe("true");
  await user.type(email, "ada@example.com");
  await user.type(screen.getByLabelText(/^Password/), "correct horse");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Signed in.");
});

it("sign-in rejects an email without @", async () => {
  const user = userEvent.setup();
  render(<SignInPage />);
  await user.type(screen.getByRole("textbox", { name: "Email" }), "ada.example.com");
  await user.type(screen.getByLabelText(/^Password/), "correct horse");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  const summary = screen.getByRole("alert");
  expect(summary.textContent).toContain("Enter an email address like name@example.com");
  expect(summary.textContent).not.toContain("Enter your password");
});
```
5. Browser check: `make gallery`, open `http://localhost:5173/#/docs/recipes/sign-in`, "Preview" tab, at preview widths "Full width" and "Phone · 375". In light: the logo, the "Sign in to Quill" heading and the card stack in one column no wider than the small container; clicking "Sign in" with both fields empty shows the "Please fix the following" summary at the top of the card and a message under each field, in the danger colour; clicking a summary link moves focus to that field (FormErrorSummary does not move focus on submit, so do not expect that); at Phone width the card fills the width inside the container's side padding. In dark: the same layout, the card surface is dark with light text, the summary and field messages stay in a legible danger colour, and the links are in the accent colour.
6. Gates, in order: `make generate`, `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=recipes`, `make test`, `make examples-check`, `make gallery-budget` (prints the `initial JavaScript` figure; quote it in the report), `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run. `make generate-check` compares against the git index, so the builder does not run it; the lead runs it after staging the change. Do not edit `tools/gallery-budget.ts`: T-0438 edits `GALLERY_RULES` in the same wave, and the lead applies T-0437's ratchet rule once after the wave merges.

## Evidence
- Built by a Sonnet builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
