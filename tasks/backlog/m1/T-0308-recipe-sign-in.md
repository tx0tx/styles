---
id: T-0308
title: Add the sign-in page recipe
kind: feature
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0030
implements: []
depends_on: [T-0303, T-0305]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/sign-in.recipe.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304]
derived_from: "T-0030 draft — 'and more': an authentication page"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
An agent can start a full sign-in page (brand, form, validation and recovery links) from a tested recipe.

## Out of scope
- Sign-up, password reset and two-factor pages — not planned.
- The gallery docs example `apps/gallery/src/docs/examples/sign-in-form.tsx` stays as it is; this recipe wraps the same form pattern in a whole page.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `sign-in`, title "Sign in", and its `components` include `Card`, `Form`, `Field`, `Input`, `Checkbox`, `Button`, `Link` and `Logo`.
- AC2. Given the generated suites, then the recipe renders on the server, on the client with zero axe violations, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, when the form is submitted empty (user-event click on the "Sign in" button), then the error summary (`role="alert"`) contains "Enter your email address" and "Enter your password", and the Email input has `aria-invalid="true"`. Positive control: after typing `ada@example.com` and `correct horse` and clicking "Sign in" again, the same render has no `role="alert"` element and the `role="status"` element reads "Signed in." (the same submit handler ran and cleared the errors).
- AC4. Given the rendered recipe, when the email `ada.example.com` (no `@`) and the password `correct horse` are submitted, then the error summary contains "Enter an email address like name@example.com" and does not contain "Enter your password". Positive control: the summary is present (`getByRole("alert")` finds it), so the absence is read from a rendered summary.

## Cases not decided here
None: the validation rules are fixed in Build notes 3 (empty email, email without `@`, empty password); any non-empty password is accepted.

## Tests to write first
- AC1 — add the row `"sign-in": ["Card", "Form", "Field", "Input", "Checkbox", "Button", "Link", "Logo"]` to `EXPECTED_COMPONENTS` in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`) — T-0303's "every recipe uses at least its expected components" then asserts the `sign-in` recipe's `components` contain each of the eight names; fails until done because T-0303's "every row has a recipe" check finds no manifest recipe with slug `sign-in`.
- AC2 — T-0303's per-recipe `describe.each(manifest.recipes)` cases for `sign-in`: `renderToString(<SignInPage />)` is not `""`, `axeViolations(container)` equals `[]`, and in `packages/mcp/src/recipes.test.ts` `validateUsage(manifest, recipe.code)` has `issues` equal to `[]`, `unparsed` equal to `[]` and a non-empty `checked`. No test is written here; before the work no `sign-in` case exists and the AC1 row fails.
- AC3 — "sign-in lists both missing fields on an empty submit" — new test in `packages/styles/src/recipes/recipes.test.tsx` using `userEvent` (named import from `@testing-library/user-event`) — `render(<SignInPage />)` imported from `./sign-in.recipe.tsx`; `await user.click(screen.getByRole("button", { name: "Sign in" }))`; asserts `screen.getByRole("alert")` has text content containing `"Enter your email address"` and `"Enter your password"`, and `screen.getByRole("textbox", { name: "Email" })` has attribute `aria-invalid` equal to `"true"` (by role, because the label's text also holds the hidden required marker `*`); then types `ada@example.com` into that textbox and `correct horse` into `screen.getByLabelText(/^Password/)`, clicks "Sign in" again, and asserts `screen.queryByRole("alert")` is `null` and `screen.getByRole("status")` has text content `"Signed in."` — fails until done because `./sign-in.recipe.tsx` does not exist.
- AC4 — "sign-in rejects an email without @" — same file — types `ada.example.com` and `correct horse`, clicks "Sign in", asserts `screen.getByRole("alert")` has text content containing `"Enter an email address like name@example.com"` and not containing `"Enter your password"` — fails for the same reason.

## Provides
- `packages/styles/src/recipes/sign-in.recipe.tsx` exporting `SignInPage`; entry `{ slug: "sign-in", title: "Sign in", description: "A centred sign-in page with validation on submit, an error summary and recovery links." }`.

## Relies on
- T-0303 — recipe convention, `recipes.meta.ts`, `EXPECTED_COMPONENTS`, generated suites.
- T-0305 — gallery route for the browser check.

## Contract
None: manifest data only.

## Measurement
- Size: ~4 kB more in the manifest; no budget.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `apps/gallery/src/docs/examples/sign-in-form.tsx` (its `useState` errors and `signedIn`, `Form noValidate errors={errors}`, `FormErrorSummary labels={LABELS}`, the `Field` render-function wiring) and the props of Form, Field, Input, Checkbox, Link, Heading, Text, Container and Stack in `packages/styles/manifest.generated.json`. Copy its structure with relative imports (`../components/<slug>/<slug>.tsx`: `Button`; `Card, CardContent`; `Checkbox`; `Container`; `Field, FieldError, FieldLabel`; `Form, FormErrorSummary`; `Heading`; `Input`; `Link`; `Logo`; `Stack`; `Text`) and `useState` from `react`. Drop its `style={{ maxWidth: "24rem" }}`, its `CardHeader` (the page heading replaces it) and the inline `style` on its status line. No `"use client"` directive (T-0303 convention).
2. Module-level `const LABELS = { email: "Email", password: "Password" };` between the imports and the function. `export function SignInPage()` returns `<main>` > `<Container size="sm">` > `<Stack gap="6">` holding, in order:
   - `<Logo />`;
   - `<Heading level={1}>Sign in to Quill</Heading>`;
   - `<Card><CardContent>` > `<Form noValidate errors={errors}>` with the `onSubmit` handler written out in step 3 holding, in order: `<FormErrorSummary labels={LABELS} />`; `<Field name="email" required>` with the render function `{(control) => (<><FieldLabel>Email</FieldLabel><Input name="email" type="email" autoComplete="email" {...control} /><FieldError /></>)}`; `<Field name="password" required>` the same with `FieldLabel` "Password" and `<Input name="password" type="password" autoComplete="current-password" {...control} />`; `<Link href="/forgot-password">Forgot your password?</Link>`; `<Checkbox name="remember">Keep me signed in</Checkbox>`; `<Button type="submit" fullWidth>Sign in</Button>`; `<Text role="status">{signedIn ? "Signed in." : null}</Text>`;
   - after the card, `<Text>New to Quill? <Link href="/sign-up">Create an account</Link></Text>`.
3. State and handler, exactly:
   ```tsx
   const [errors, setErrors] = useState<Record<string, string>>({});
   const [signedIn, setSignedIn] = useState(false);
   ```
   ```tsx
   onSubmit={(event) => {
     event.preventDefault();
     const data = new FormData(event.currentTarget);
     const email = String(data.get("email") ?? "");
     const password = String(data.get("password") ?? "");
     const next: Record<string, string> = {};
     if (email === "") next.email = "Enter your email address";
     else if (!email.includes("@")) next.email = "Enter an email address like name@example.com";
     if (password === "") next.password = "Enter your password";
     setErrors(next);
     setSignedIn(Object.keys(next).length === 0);
   }}
   ```
4. Register `{ slug: "sign-in", title: "Sign in", description: "A centred sign-in page with validation on submit, an error summary and recovery links." }` in `packages/styles/src/recipes/recipes.meta.ts`, keeping the array sorted by `slug`.
5. Browser check: `make gallery`, open `#/docs/recipes/sign-in`, "Preview" tab, at Full and Phone preview widths. In light: the logo, the "Sign in to Quill" heading and the card stack in one centred column no wider than the small container; clicking "Sign in" with both fields empty shows the "Please fix the following" summary at the top of the card and a message under each field, in the danger colour; clicking a summary link moves focus to that field (FormErrorSummary does not move focus on submit, so do not expect that); at Phone width the card fills the width with the container's side padding. In dark: the same layout, the card surface is dark with light text, the summary and field messages stay in a legible danger colour, and the links are in the accent colour.
6. Gates: `make generate`, `make generate-check` (after staging), `make typecheck`, `make test FILTER=recipes`, `make test`, `make gallery-build`, `make lint` (unsandboxed).
