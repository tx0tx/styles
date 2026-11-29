---
id: T-0307
title: Add the landing page recipe
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0030
implements: []
depends_on: [T-0303, T-0305, T-0310]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/landing-page.recipe.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304]
derived_from: "T-0030 draft — landing-page composition"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
An agent can start a product landing page (navigation, hero, features, pricing, questions, call to action, footer) from a tested recipe.

## Out of scope
- Brand-book pages — the brand-book tasks T-0410 to T-0418.
- Testimonials, logo clouds and media heroes: available as components; not in this recipe, to keep it one screenful per section.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `landing-page`, title "Landing page", and its `components` include `Navbar`, `Hero`, `FeatureGrid`, `PricingTable`, `FAQ`, `CTA` and `Footer`.
- AC2. Given the generated suites, then the recipe renders on the server, renders on the client with zero axe violations, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, then it has exactly one `h1` (the `HeroTitle` "Write it down once. Find it forever."), its `h2` headings in document order are exactly "Why teams switch", "Pricing", "Questions", "Start writing today", "Product", "Company", "Legal", and it has exactly one `<main>`, which contains the hero and the FAQ and contains neither the navbar's `<header>` nor the `<footer>`.
- AC4. Given the rendered recipe, then the navbar links "Features", "Pricing" and "Questions" point at `#features`, `#pricing` and `#faq`, and an element with each of those ids exists in the page.

## Cases not decided here
None: static sample content; the billing toggle and the FAQ disclosures are owned and tested by PricingTable and FAQ.

## Tests to write first
- AC1 — add the row `"landing-page": ["Navbar", "Hero", "FeatureGrid", "PricingTable", "FAQ", "CTA", "Footer"]` to `EXPECTED_COMPONENTS` in `packages/styles/src/recipes/recipes.test.tsx` (project `styles`) — T-0303's "every recipe uses at least its expected components" then asserts the `landing-page` recipe's `components` contain each of the seven names; fails until done because T-0303's "every row has a recipe" check finds no manifest recipe with slug `landing-page`.
- AC2 — T-0303's per-recipe `describe.each(manifest.recipes)` cases for `landing-page`: `renderToString(<LandingPage />)` is not `""`, `axeViolations(container)` equals `[]`, and in `packages/mcp/src/recipes.test.ts` `validateUsage(manifest, recipe.code)` has `issues` equal to `[]`, `unparsed` equal to `[]` and a non-empty `checked`. No test is written here; before the work no `landing-page` case exists and the AC1 row fails.
- AC3 — "the landing page has one h1, h2 sections and one main" — new test in the same `recipes.test.tsx` — `render(<LandingPage />)` imported from `./landing-page.recipe.tsx`; asserts `container.querySelectorAll("h1")` has length `1` with text `"Write it down once. Find it forever."`; `[...container.querySelectorAll("h2")].map((h) => h.textContent)` equals `["Why teams switch", "Pricing", "Questions", "Start writing today", "Product", "Company", "Legal"]`; `container.querySelectorAll("main")` has length `1`; that `main` contains the `h1` and the "Questions" `h2`; and `main.querySelector("header")` and `main.querySelector("footer")` are `null` while `container.querySelector("header")` and `container.querySelector("footer")` are not (the positive control for the two absences) — fails until done because `./landing-page.recipe.tsx` does not exist.
- AC4 — "the landing page navigation targets exist" — same file — for each of `["Features", "#features"]`, `["Pricing", "#pricing"]`, `["Questions", "#faq"]`: `within(container.querySelector("header") as HTMLElement).getByRole("link", { name })` has attribute `href` equal to the target, and `container.querySelector(target)` is not `null` — fails for the same reason.

## Provides
- `packages/styles/src/recipes/landing-page.recipe.tsx` exporting `LandingPage`; entry `{ slug: "landing-page", title: "Landing page", description: "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action." }`.

## Relies on
- T-0303 — recipe convention, `recipes.meta.ts`, `EXPECTED_COMPONENTS`, generated suites.
- T-0305 — gallery route for the browser check.
- T-0310 — `lucide-react` devDependency and the icon rule.

## Contract
None: manifest data only.

## Measurement
- Size: ~7 kB more in `manifest.generated.json`; no budget.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
Sample copy and data in the file.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read the first example and the `partDocs` of Navbar, Hero, FeatureGrid, PricingTable (`PricingPlan`, `PricingFeature { label; included? }`), FAQ (`FAQEntry { question; answer; defaultOpen? }`), CTA, Footer and Link in `packages/styles/manifest.generated.json`. Every heading level below is the component's default; do not pass `level` or `headingLevel`.
2. Imports: `HistoryIcon, LockIcon, SearchIcon, TagIcon, UsersIcon, ZapIcon` from `lucide-react`; `Button`, `CTA`, `FAQ`, `FeatureGrid, Feature`, `Footer, FooterBottom, FooterColumn`, `Hero, HeroActions, HeroDescription, HeroEyebrow, HeroTitle`, `Link`, `Logo`, `Navbar, NavbarActions, NavbarBrand, NavbarItem, NavbarMenuToggle, NavbarNav`, `PricingTable, PricingPlan`, each from `../components/<slug>/<slug>.tsx`. No `react` import is needed.
3. Module-level constant between the imports and the function:
   ```tsx
   const QUESTIONS = [
     {
       question: "Can I import from other apps?",
       answer: "Yes. Quill imports Markdown, Notion and Google Docs exports, and keeps their headings and links.",
     },
     {
       question: "Is there a free plan?",
       answer: "Yes. The Free plan covers up to three people with 1 GB of storage, for as long as you like.",
     },
     {
       question: "Where is my data stored?",
       answer: "In data centres in the EU or the US, chosen when you create your workspace, encrypted at rest.",
     },
     {
       question: "Can I cancel any time?",
       answer: "Yes. Cancel from the billing page and keep access until the end of the period you paid for.",
     },
   ];
   ```
4. `export function LandingPage()` returns a fragment holding, in order:
   - `<Navbar>`: `<NavbarBrand href="/"><Logo /></NavbarBrand>`; `<NavbarNav>` with `<NavbarItem href="#features">Features</NavbarItem>`, `<NavbarItem href="#pricing">Pricing</NavbarItem>`, `<NavbarItem href="#faq">Questions</NavbarItem>`; `<NavbarActions>` with `<Button variant="ghost" size="sm">Sign in</Button>` and `<Button size="sm">Start free</Button>`; `<NavbarMenuToggle />` last.
   - `<main>` holding:
     - `<Hero variant="centered">`: `<HeroEyebrow>Notes for teams</HeroEyebrow>`, `<HeroTitle>Write it down once. Find it forever.</HeroTitle>`, `<HeroDescription>Quill keeps meeting notes, specs and decisions in one searchable place, with history for every change.</HeroDescription>`, `<HeroActions>` with `<Button size="lg">Start free</Button>` and `<Button size="lg" variant="outline">See pricing</Button>`.
     - `<FeatureGrid id="features" title="Why teams switch" columns={3}>` (FeatureGrid renders a `<section>`, so `id` lands on it) with six `Feature`s, each `icon={<XIcon size="1em" aria-hidden />}`: `SearchIcon` "Search everything" — "Find any note by a word, a person or a date in under a second."; `UsersIcon` "Write together" — "See teammates' cursors and edits live, with comments beside the text."; `HistoryIcon` "Every version kept" — "Step back through every change and restore any earlier version."; `LockIcon` "Private by default" — "Notes are visible only to the people and groups you share them with."; `ZapIcon` "Fast on any device" — "Opens instantly on phone, tablet and desktop, and works offline."; `TagIcon` "Organise with tags" — "Group notes across teams with tags instead of folders."
     - `<PricingTable id="pricing" title="Pricing" billingToggle yearlySavings="Save 2 months">` with three `PricingPlan`s:
       - `name="Free" price="$0" yearlyPrice="$0" description="For small teams getting started."`, `features={[{ label: "Up to 3 members" }, { label: "1 GB storage" }, { label: "Version history", included: false }, { label: "Single sign-on", included: false }]}`, `cta={<Button variant="outline" tone="neutral" fullWidth aria-label="Start with Free">Start free</Button>}`;
       - `featured name="Team" price="$8" yearlyPrice="$80" description="For teams that write every day."`, `features={[{ label: "Unlimited members" }, { label: "100 GB storage" }, { label: "Version history for 1 year" }, { label: "Single sign-on", included: false }]}`, `cta={<Button fullWidth aria-label="Choose Team">Choose plan</Button>}`;
       - `name="Business" price="$16" yearlyPrice="$160" description="For companies with security reviews."`, `features={[{ label: "Unlimited members" }, { label: "1 TB storage" }, { label: "Unlimited version history" }, { label: "Single sign-on" }, { label: "Audit log" }]}`, `cta={<Button variant="outline" tone="neutral" fullWidth aria-label="Choose Business">Choose plan</Button>}`.
     - `<FAQ id="faq" title="Questions" items={QUESTIONS} />`.
     - `<CTA title="Start writing today" description="Free for up to three people. No card needed." tone="subtle" actions={<Button>Start free</Button>} />`.
   - After `</main>`: `<Footer brand={<Logo />}>` holding three `FooterColumn`s and a `FooterBottom`. Every footer link is written `<Link href="<href>" underline="hover" tone="neutral"><text></Link>`, as in the Footer `Basic` example:
     - `<FooterColumn title="Product">`: Features `#features`, Pricing `#pricing`, Changelog `/changelog`;
     - `<FooterColumn title="Company">`: About `/about`, Careers `/careers`, Contact `/contact`;
     - `<FooterColumn title="Legal">`: Privacy `/privacy`, Terms `/terms`;
     - `<FooterBottom><span>© 2026 Quill Ltd.</span></FooterBottom>`.
5. Owner's taste: no gradients, glow or glass. Use `CTA tone="subtle"`, not `accent`; character comes from type and structure.
6. Register `{ slug: "landing-page", title: "Landing page", description: "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action." }` in `packages/styles/src/recipes/recipes.meta.ts`, keeping the array sorted by `slug`.
7. Browser check: `make gallery`, open `#/docs/recipes/landing-page`, "Preview" tab, at Full width, Tablet and Phone. In light: the hero text is centred and its title wraps in balanced lines; the six features sit in 3 columns at Full width, 2 at Tablet and 1 at Phone; the Team plan stands out only by its border and "Most popular" label; clicking "Yearly" in the billing toggle changes the prices to $0, $80 and $160; at Phone width the navbar links move behind the Menu toggle; the closing call to action has a flat subtle background. In dark: the same layout, every section surface is dark with light text, the featured plan's border is still visible against the dark surface, and no section keeps a white background or a gradient.
8. Gates: `make generate`, `make generate-check` (after staging), `make typecheck`, `make test FILTER=recipes`, `make test`, `make gallery-build`, `make lint` (unsandboxed).
