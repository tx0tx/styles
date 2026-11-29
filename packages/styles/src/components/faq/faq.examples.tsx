import { Link } from "../link/link.tsx";
import { FAQ } from "./faq.tsx";

const QUESTIONS = [
  {
    question: "Is there a free plan?",
    answer: "Yes. The Starter plan is free for up to three projects and never expires.",
    defaultOpen: true,
  },
  {
    question: "Can I change plans later?",
    answer:
      "Any time. Upgrades apply immediately and are prorated; downgrades take effect at the end of the billing period.",
  },
  {
    question: "Do you offer discounts for nonprofits?",
    answer: "Registered nonprofits and open-source maintainers get 50% off any paid plan.",
  },
  {
    question: "Where is my data stored?",
    answer:
      "In the region you choose when you create a project: the United States, the European Union or Singapore.",
  },
];

export function SingleColumn() {
  return <FAQ title="Questions, answered" items={QUESTIONS} />;
}

export function TwoColumnWithExclusiveGroup() {
  return (
    <FAQ
      layout="two-column"
      group="billing"
      title="Billing and plans"
      description={
        <>
          Still stuck? <Link href="#support">Ask our support team</Link>.
        </>
      }
      items={QUESTIONS}
    />
  );
}

export function WithRichAnswers() {
  return (
    <FAQ
      level={3}
      title="Security"
      items={[
        {
          question: "Are you SOC 2 compliant?",
          answer: (
            <>
              <p>We completed our SOC 2 Type II audit in March and renew it every year.</p>
              <p>
                The report is available under NDA from <Link href="#trust">our trust centre</Link>.
              </p>
            </>
          ),
        },
        {
          question: "Can we bring our own encryption keys?",
          answer:
            "Yes, on the Business plan, through your cloud provider's key management service.",
        },
      ]}
    />
  );
}
