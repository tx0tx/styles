---
id: T-0307
title: Add the landing page recipe
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: [T-0303, T-0305, T-0310]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/landing-page.recipe.tsx, packages/styles/src/recipes/landing-page.test.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304]
derived_from: "the page-recipes draft of E-004 (landing-page composition); ADR-0004, the manifest drives the gallery, the MCP server and the generated tests"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0303, T-0305, T-0310]
---

## Outcome
An agent can start a product landing page (navigation, hero, features, pricing, questions, call to action, footer) from a tested recipe.

## Out of scope
- Brand-book pages: the brand-book tasks T-0410 to T-0418.
- Testimonials, logo clouds and media heroes: available as components; not in this recipe, to keep it one screenful per section.
- Previews that nest the recipe's `<main>` inside the gallery's own `<main>`: a gallery concern, not tested by this task.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `landing-page`, title "Landing page", and its `components` include `Navbar`, `Hero`, `FeatureGrid`, `PricingTable`, `FAQ`, `CTA` and `Footer`.
- AC2. Given the generated suites, then the recipe renders on the server, renders on the client with zero axe violations, imports only public entry points, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, then it has exactly one `h1` (the `HeroTitle` "Write it down once. Find it forever."), its `h2` headings in document order are exactly "Why teams switch", "Pricing", "Questions", "Start writing today", "Product", "Company", "Legal", and it has exactly one `<main>`, which contains the hero and the FAQ and contains neither a `<header>` nor a `<footer>`. Positive control: the same render's `container` does contain a `<header>` (the navbar) and a `<footer>`.
- AC4. Given the rendered recipe, then the navbar links "Features", "Pricing" and "Questions" point at `#features`, `#pricing` and `#faq`, and an element with each of those ids exists in the page.

## Cases not decided here
None: static sample content; the billing toggle and the FAQ disclosures are owned and tested by PricingTable and FAQ.

## Tests to write first
- AC1: in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`), add the row `"landing-page": ["Navbar", "Hero", "FeatureGrid", "PricingTable", "FAQ", "CTA", "Footer"],` to `EXPECTED_COMPONENTS`. The existing per-recipe test "uses at least its expected components" then asserts `recipe.components` contains each of the seven names. Fails before: "recipes > has an expected-components row for every recipe" compares the sorted keys `["landing-page", "settings"]` with the manifest slugs `["settings"]`.
- AC2: no new test. The existing `describe.each(manifest.recipes)` cases in `recipes.test.tsx` ("renders on the server", "renders on the client without accessibility violations" with `axeViolations(container)` equal to `[]`, "imports only public entry points") and in `packages/mcp/src/recipes.test.ts` ("passes styles_validate_usage": `issues` and `unparsed` equal `[]`, `checked` non-empty) gain a `recipe landing-page` entry. Fails before: no such case exists, and the AC1 row fails as above.
- AC3: new file `packages/styles/src/recipes/landing-page.test.tsx`, test "the landing page has one h1, h2 sections and one main": `h1` count `1` with text `"Write it down once. Find it forever."`; the `h2` texts equal the seven-item array of AC3; `main` count `1`; that `main` contains the `h1` and the "Questions" `h2`; `main.querySelector("header")` and `main.querySelector("footer")` are `null`, while `container.querySelector("header")` and `container.querySelector("footer")` are not. Fails before: the import `./landing-page.recipe.tsx` does not resolve.
- AC4: same file, `it.each` "the landing page navigation link %s targets an element in the page" over `["Features", "#features"]`, `["Pricing", "#pricing"]`, `["Questions", "#faq"]`: `within(header).getByRole("link", { name })` has `href` equal to the target, and `container.querySelector(target)` is not `null`. Fails before: the same unresolved import.

## Provides
- `packages/styles/src/recipes/landing-page.recipe.tsx` exporting `LandingPage`; entry `{ slug: "landing-page", title: "Landing page", description: "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action." }`.

## Relies on
- T-0303: recipe convention, `recipes.meta.ts`, `EXPECTED_COMPONENTS`, the generated suites in `recipes.test.tsx` and `packages/mcp/src/recipes.test.ts`.
- T-0305: the gallery route `#/docs/recipes/<slug>`, for the browser check.
- T-0310: `lucide-react` devDependency and the `<NameIcon size="1em" aria-hidden />` rule.

## Contract
None: manifest data only.

## Measurement
- Gallery first load (`make gallery-budget`, gzip bytes of initial JavaScript): before 899_682 on the wave-4 tree (commit 7cf2774); with this recipe alone 903_438 (+3_756); with all four wave-5 recipes 908_882. Budget 910_000 (T-0437, unchanged by this task). Initial CSS stays 44_353 of 60_000.
- Eval gate: None: no eval applies to a UI recipe.

## Telemetry
None: a UI library emits none.

## Fixtures
Sample copy and data in the file.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0303's `settings.recipe.tsx`.
- Pre-flight 2026-11-30 on a copy of commit 7cf2774 with all four wave-5 recipes applied exactly as written: `make generate` (landing-page `components` = Button, CTA, FAQ, FeatureGrid, Footer, Hero, Link, Logo, Navbar, PricingTable), `make typecheck`, `make test FILTER=recipes` (51 tests), `make test` (2451 tests), `make examples-check`, `make pack-check` and `make gallery-budget` passed. None of Hero, FeatureGrid, PricingTable, FAQ or CTA renders a `<header>`, so AC3's absence holds (seen passing). `make lint`, `make test-react18` and the browser check were not run.
- Changed in pre-flight: the second audit's minors (nonexistent `decomposed_from`, unnamed `Feature` props, generate-check wording, AC2's fails-before reason); AC3 now labels its positive control; tests moved to their own file; the browser check separates container-query layouts (preview width) from the Navbar collapse (viewport).
- Every heading level is the component default; the recipe passes no `level` or `headingLevel`. Owner's taste: no gradients, glow or glass; `CTA tone="subtle"`.

## Merge notes
T-0306 (dashboard), T-0307 (landing-page), T-0308 (sign-in) and T-0309 (resource-list) are built in parallel worktrees. Each one's recipe file and test file are new and private to it; the only shared hand-edited files are `recipes.meta.ts` and the `EXPECTED_COMPONENTS` table in `recipes.test.tsx`, plus the generated `manifest.generated.json`.
- This task inserts its `recipes.meta.ts` entry directly before the `settings` entry (the line `  {` that precedes `    slug: "settings",`), and its `EXPECTED_COMPONENTS` row directly before the line `  settings: ["Card", "Field", "PageHeader", "Switch"],`. Order has no effect on behaviour: `tools/manifest.ts` sorts `manifest.recipes` by slug, and the test sorts the table's keys.
- dashboard, landing-page and resource-list all insert directly before `settings`, so git reports a conflict in those two places when the second and third of them merge. The lead resolves it by keeping every side's entry and row, in slug order (dashboard, landing-page, resource-list, settings, sign-in).
- `manifest.generated.json` is never merged by hand: the lead takes either side, runs `make generate`, then `make test FILTER=recipes` and `make gallery-budget` on the merged tree (pre-flight, all four merged: 51 recipe tests pass and the first load is 908_882 of 910_000 bytes).

## Build notes
1. Create `packages/styles/src/recipes/landing-page.recipe.tsx` with exactly this content (verified in pre-flight):
```tsx
import { HistoryIcon, LockIcon, SearchIcon, TagIcon, UsersIcon, ZapIcon } from "lucide-react";
import { Button } from "../components/button/button.tsx";
import { CTA } from "../components/cta/cta.tsx";
import { FAQ } from "../components/faq/faq.tsx";
import { Feature, FeatureGrid } from "../components/feature-grid/feature-grid.tsx";
import { Footer, FooterBottom, FooterColumn } from "../components/footer/footer.tsx";
import {
  Hero,
  HeroActions,
  HeroDescription,
  HeroEyebrow,
  HeroTitle,
} from "../components/hero/hero.tsx";
import { Link } from "../components/link/link.tsx";
import { Logo } from "../components/logo/logo.tsx";
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarItem,
  NavbarMenuToggle,
  NavbarNav,
} from "../components/navbar/navbar.tsx";
import { PricingPlan, PricingTable } from "../components/pricing-table/pricing-table.tsx";

const QUESTIONS = [
  {
    question: "Can I import from other apps?",
    answer:
      "Yes. Quill imports Markdown, Notion and Google Docs exports, and keeps their headings and links.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. The Free plan covers up to three people with 1 GB of storage, for as long as you like.",
  },
  {
    question: "Where is my data stored?",
    answer:
      "In data centres in the EU or the US, chosen when you create your workspace, encrypted at rest.",
  },
  {
    question: "Can I cancel any time?",
    answer:
      "Yes. Cancel from the billing page and keep access until the end of the period you paid for.",
  },
];

export function LandingPage() {
  return (
    <>
      <Navbar>
        <NavbarBrand href="/">
          <Logo />
        </NavbarBrand>
        <NavbarNav>
          <NavbarItem href="#features">Features</NavbarItem>
          <NavbarItem href="#pricing">Pricing</NavbarItem>
          <NavbarItem href="#faq">Questions</NavbarItem>
        </NavbarNav>
        <NavbarActions>
          <Button variant="ghost" size="sm">
            Sign in
          </Button>
          <Button size="sm">Start free</Button>
        </NavbarActions>
        <NavbarMenuToggle />
      </Navbar>
      <main>
        <Hero variant="centered">
          <HeroEyebrow>Notes for teams</HeroEyebrow>
          <HeroTitle>Write it down once. Find it forever.</HeroTitle>
          <HeroDescription>
            Quill keeps meeting notes, specs and decisions in one searchable place, with history for
            every change.
          </HeroDescription>
          <HeroActions>
            <Button size="lg">Start free</Button>
            <Button size="lg" variant="outline">
              See pricing
            </Button>
          </HeroActions>
        </Hero>
        <FeatureGrid id="features" title="Why teams switch" columns={3}>
          <Feature
            icon={<SearchIcon size="1em" aria-hidden />}
            title="Search everything"
            description="Find any note by a word, a person or a date in under a second."
          />
          <Feature
            icon={<UsersIcon size="1em" aria-hidden />}
            title="Write together"
            description="See teammates' cursors and edits live, with comments beside the text."
          />
          <Feature
            icon={<HistoryIcon size="1em" aria-hidden />}
            title="Every version kept"
            description="Step back through every change and restore any earlier version."
          />
          <Feature
            icon={<LockIcon size="1em" aria-hidden />}
            title="Private by default"
            description="Notes are visible only to the people and groups you share them with."
          />
          <Feature
            icon={<ZapIcon size="1em" aria-hidden />}
            title="Fast on any device"
            description="Opens instantly on phone, tablet and desktop, and works offline."
          />
          <Feature
            icon={<TagIcon size="1em" aria-hidden />}
            title="Organise with tags"
            description="Group notes across teams with tags instead of folders."
          />
        </FeatureGrid>
        <PricingTable id="pricing" title="Pricing" billingToggle yearlySavings="Save 2 months">
          <PricingPlan
            name="Free"
            price="$0"
            yearlyPrice="$0"
            description="For small teams getting started."
            features={[
              { label: "Up to 3 members" },
              { label: "1 GB storage" },
              { label: "Version history", included: false },
              { label: "Single sign-on", included: false },
            ]}
            cta={
              <Button variant="outline" tone="neutral" fullWidth aria-label="Start with Free">
                Start free
              </Button>
            }
          />
          <PricingPlan
            featured
            name="Team"
            price="$8"
            yearlyPrice="$80"
            description="For teams that write every day."
            features={[
              { label: "Unlimited members" },
              { label: "100 GB storage" },
              { label: "Version history for 1 year" },
              { label: "Single sign-on", included: false },
            ]}
            cta={
              <Button fullWidth aria-label="Choose Team">
                Choose plan
              </Button>
            }
          />
          <PricingPlan
            name="Business"
            price="$16"
            yearlyPrice="$160"
            description="For companies with security reviews."
            features={[
              { label: "Unlimited members" },
              { label: "1 TB storage" },
              { label: "Unlimited version history" },
              { label: "Single sign-on" },
              { label: "Audit log" },
            ]}
            cta={
              <Button variant="outline" tone="neutral" fullWidth aria-label="Choose Business">
                Choose plan
              </Button>
            }
          />
        </PricingTable>
        <FAQ id="faq" title="Questions" items={QUESTIONS} />
        <CTA
          title="Start writing today"
          description="Free for up to three people. No card needed."
          tone="subtle"
          actions={<Button>Start free</Button>}
        />
      </main>
      <Footer brand={<Logo />}>
        <FooterColumn title="Product">
          <Link href="#features" underline="hover" tone="neutral">
            Features
          </Link>
          <Link href="#pricing" underline="hover" tone="neutral">
            Pricing
          </Link>
          <Link href="/changelog" underline="hover" tone="neutral">
            Changelog
          </Link>
        </FooterColumn>
        <FooterColumn title="Company">
          <Link href="/about" underline="hover" tone="neutral">
            About
          </Link>
          <Link href="/careers" underline="hover" tone="neutral">
            Careers
          </Link>
          <Link href="/contact" underline="hover" tone="neutral">
            Contact
          </Link>
        </FooterColumn>
        <FooterColumn title="Legal">
          <Link href="/privacy" underline="hover" tone="neutral">
            Privacy
          </Link>
          <Link href="/terms" underline="hover" tone="neutral">
            Terms
          </Link>
        </FooterColumn>
        <FooterBottom>
          <span>© 2026 Quill Ltd.</span>
        </FooterBottom>
      </Footer>
    </>
  );
}
```
2. In `packages/styles/src/recipes/recipes.meta.ts`, insert directly before the `settings` entry:
```ts
  {
    slug: "landing-page",
    title: "Landing page",
    description:
      "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action.",
  },
```
3. In `packages/styles/src/recipes/recipes.test.tsx`, insert the AC1 row directly before the `settings` row of `EXPECTED_COMPONENTS`. Change nothing else in that file.
4. Create `packages/styles/src/recipes/landing-page.test.tsx` with exactly this content:
```tsx
import { render, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { LandingPage } from "./landing-page.recipe.tsx";

it("the landing page has one h1, h2 sections and one main", () => {
  const { container } = render(<LandingPage />);
  const h1s = container.querySelectorAll("h1");
  expect(h1s).toHaveLength(1);
  expect(h1s[0]?.textContent).toBe("Write it down once. Find it forever.");
  expect([...container.querySelectorAll("h2")].map((h) => h.textContent)).toEqual([
    "Why teams switch",
    "Pricing",
    "Questions",
    "Start writing today",
    "Product",
    "Company",
    "Legal",
  ]);
  const mains = container.querySelectorAll("main");
  expect(mains).toHaveLength(1);
  const main = mains[0] as HTMLElement;
  expect(main.contains(h1s[0] ?? null)).toBe(true);
  const questions = [...container.querySelectorAll("h2")].find(
    (h) => h.textContent === "Questions",
  );
  expect(main.contains(questions ?? null)).toBe(true);
  expect(main.querySelector("header")).toBeNull();
  expect(main.querySelector("footer")).toBeNull();
  expect(container.querySelector("header")).not.toBeNull();
  expect(container.querySelector("footer")).not.toBeNull();
});

it.each([
  ["Features", "#features"],
  ["Pricing", "#pricing"],
  ["Questions", "#faq"],
])("the landing page navigation link %s targets an element in the page", (name, target) => {
  const { container } = render(<LandingPage />);
  const header = container.querySelector("header") as HTMLElement;
  expect(within(header).getByRole("link", { name }).getAttribute("href")).toBe(target);
  expect(container.querySelector(target)).not.toBeNull();
});
```
5. Browser check: `make gallery`, open `http://localhost:5173/#/docs/recipes/landing-page` in a window 1440 px wide, "Preview" tab. FeatureGrid, PricingTable, Hero, CTA and FAQ lay out by container queries, so they follow the preview-width control. In light: at "Full width" the hero text is centred and the six features sit in 3 columns; at "Tablet · 768" the features sit in 2 columns; at "Phone · 375" in 1 column and the three plans stack; the Team plan stands out only by its border and the "Most popular" label; clicking "Yearly" in the billing toggle changes the prices to $0, $80 and $160; the closing call to action has a flat subtle background. The Navbar collapses by viewport, so narrow the browser window itself below 768 px (DevTools device toolbar, 375 px): the "Features", "Pricing" and "Questions" links move behind the menu toggle. In dark: the same layout, every section surface is dark with light text, the featured plan's border is still visible, and no section keeps a white background or a gradient.
6. Gates, in order: `make generate`, `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=recipes`, `make test`, `make examples-check`, `make gallery-budget` (prints the `initial JavaScript` figure; quote it in the report), `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run. `make generate-check` compares against the git index, so the builder does not run it; the lead runs it after staging the change. Do not edit `tools/gallery-budget.ts`: T-0438 edits `GALLERY_RULES` in the same wave, and the lead applies T-0437's ratchet rule once after the wave merges.

## Evidence
- Built by a Haiku builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
