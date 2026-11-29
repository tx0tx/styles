import { Button } from "../button/button.tsx";
import { PricingPlan, PricingTable } from "./pricing-table.tsx";

export function WithBillingToggle() {
  return (
    <PricingTable
      title="Simple pricing that grows with you"
      description="Start free, upgrade when your team does. Cancel any time."
      billingToggle
      yearlySavings="Save 20%"
    >
      <PricingPlan
        name="Starter"
        price="$0"
        description="For side projects and trying things out."
        features={[
          { label: "3 projects" },
          { label: "Community support" },
          { label: "Preview deployments", included: false },
          { label: "Single sign-on", included: false },
        ]}
        cta={
          <Button variant="outline" tone="neutral" aria-label="Start with Starter">
            Get started
          </Button>
        }
      />
      <PricingPlan
        featured
        name="Team"
        price="$29"
        yearlyPrice="$279"
        description="For product teams that ship every week."
        features={[
          { label: "Unlimited projects" },
          { label: "Preview deployments" },
          { label: "Priority support" },
          { label: "Single sign-on", included: false },
        ]}
        cta={<Button aria-label="Start with Team">Start free trial</Button>}
      />
      <PricingPlan
        name="Business"
        price="$99"
        yearlyPrice="$949"
        description="For organisations with compliance needs."
        features={[
          { label: "Everything in Team" },
          { label: "Single sign-on" },
          { label: "Audit logs" },
          { label: "Dedicated support" },
        ]}
        cta={
          <Button variant="outline" tone="neutral" aria-label="Start with Business">
            Contact sales
          </Button>
        }
      />
    </PricingTable>
  );
}

export function TwoPlans() {
  return (
    <PricingTable title="Pick a plan" level={2}>
      <PricingPlan
        name="Personal"
        price="$12"
        period="/month, billed monthly"
        description="Everything one person needs."
        features={[{ label: "1 workspace" }, { label: "Unlimited notes" }]}
        cta={
          <Button variant="outline" tone="neutral" aria-label="Choose Personal">
            Choose plan
          </Button>
        }
      />
      <PricingPlan
        featured
        featuredLabel="Best value"
        name="Family"
        price="$20"
        period="/month, billed monthly"
        description="Up to six people, one bill."
        features={[
          { label: "6 workspaces" },
          { label: "Unlimited notes" },
          { label: "Shared folders" },
        ]}
        cta={<Button aria-label="Choose Family">Choose plan</Button>}
      />
    </PricingTable>
  );
}

export function YearlyByDefault() {
  return (
    <PricingTable
      title="Priced per seat"
      billingToggle
      defaultPeriod="yearly"
      yearlySavings="2 months free"
    >
      <PricingPlan
        name="Pro"
        price="$15"
        yearlyPrice="$150"
        period="/seat/month"
        yearlyPeriod="/seat/year"
        features={[{ label: "Unlimited boards" }, { label: "Automations" }]}
        cta={<Button aria-label="Start with Pro">Start free trial</Button>}
      />
    </PricingTable>
  );
}
