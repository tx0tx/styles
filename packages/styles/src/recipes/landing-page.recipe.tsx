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
