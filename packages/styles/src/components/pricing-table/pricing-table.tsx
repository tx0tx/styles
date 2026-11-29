import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CheckIcon, CloseIcon } from "../../internal/icons.tsx";
import { Badge } from "../badge/badge.tsx";
import { Container } from "../container/container.tsx";
import { Heading } from "../heading/heading.tsx";
import { Lead } from "../lead/lead.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";
import { PricingPeriod } from "./pricing-table-period.tsx";

export interface PricingTableProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Heading above the plans. */
  title?: ReactNode;
  /** Sentence or two under the title. */
  description?: ReactNode;
  /**
   * Semantic level of the title. Plan names are one level deeper by default.
   * @default 2
   */
  level?: 1 | 2 | 3 | 4 | 5;
  /**
   * Shows a monthly/yearly switch above the plans. This is the only part of the table that
   * runs on the client; plans show their `yearlyPrice` while yearly is chosen.
   * @default false
   */
  billingToggle?: boolean;
  /** Controlled billing period. */
  period?: "monthly" | "yearly";
  /**
   * Initial billing period when uncontrolled.
   * @default "monthly"
   */
  defaultPeriod?: "monthly" | "yearly";
  /** Called when the visitor picks a billing period. Only used with `billingToggle`. */
  onPeriodChange?: (period: "monthly" | "yearly") => void;
  /**
   * Accessible name of the billing switch.
   * @default "Billing period"
   */
  toggleLabel?: string;
  /**
   * Label of the monthly option.
   * @default "Monthly"
   */
  monthlyLabel?: string;
  /**
   * Label of the yearly option.
   * @default "Yearly"
   */
  yearlyLabel?: string;
  /** Short note shown beside the yearly option, such as "Save 20%". */
  yearlySavings?: ReactNode;
}

/** A row of pricing plans with an optional monthly/yearly billing switch. */
export const PricingTable = forwardRef<HTMLElement, PricingTableProps>(function PricingTable(
  {
    title,
    description,
    level = 2,
    billingToggle = false,
    period,
    defaultPeriod = "monthly",
    onPeriodChange,
    toggleLabel = "Billing period",
    monthlyLabel = "Monthly",
    yearlyLabel = "Yearly",
    yearlySavings,
    className,
    children,
    ...rest
  },
  ref,
) {
  const plans = <ul className="jp-pricing-table__plans">{children}</ul>;
  return (
    <section ref={ref} className={cx("jp-pricing-table", className)} {...rest}>
      <Container size="xl" padding="6" className="jp-pricing-table__inner">
        {title || description ? (
          <div className="jp-pricing-table__header">
            {title ? (
              <Heading level={level} size="4xl" balance className="jp-pricing-table__title">
                {title}
              </Heading>
            ) : null}
            {description ? (
              <Lead className="jp-pricing-table__description">{description}</Lead>
            ) : null}
          </div>
        ) : null}
        {billingToggle ? (
          <PricingPeriod
            period={period}
            defaultPeriod={defaultPeriod}
            onPeriodChange={onPeriodChange}
            toggleLabel={toggleLabel}
            monthlyLabel={monthlyLabel}
            yearlyLabel={yearlyLabel}
            yearlySavings={yearlySavings}
          >
            {plans}
          </PricingPeriod>
        ) : (
          <div className="jp-pricing-table__body" data-period="monthly">
            {plans}
          </div>
        )}
      </Container>
    </section>
  );
});

/** One line of a plan's feature list. */
export interface PricingFeature {
  /** The feature, in the words a buyer would use. Unique within the plan. */
  label: string;
  /**
   * Whether the plan includes it. Excluded features stay listed so plans compare line by line.
   * @default true
   */
  included?: boolean;
}

export interface PricingPlanProps extends Omit<ComponentPropsWithoutRef<"li">, "title"> {
  /** Name of the plan, such as "Team". */
  name: ReactNode;
  /** Price shown while monthly billing is chosen, or always when there is no `yearlyPrice`, such as "$29". */
  price: ReactNode;
  /** Price shown while yearly billing is chosen. Leave out for plans that do not change, such as a free tier. */
  yearlyPrice?: ReactNode;
  /**
   * Text after the price while monthly billing is chosen.
   * @default "/month"
   */
  period?: ReactNode;
  /**
   * Text after the price while yearly billing is chosen.
   * @default "/year"
   */
  yearlyPeriod?: ReactNode;
  /** One sentence on who the plan is for. */
  description?: ReactNode;
  /** What the plan includes and does not. */
  features?: PricingFeature[];
  /** The call to action, usually a Button. */
  cta?: ReactNode;
  /**
   * Highlights the plan with an accent border, a raised surface and a badge.
   * @default false
   */
  featured?: boolean;
  /**
   * Text of the badge on a featured plan.
   * @default "Most popular"
   */
  featuredLabel?: string;
  /**
   * Screen-reader text before an included feature. Translate it for your locale.
   * @default "Included:"
   */
  includedLabel?: string;
  /**
   * Screen-reader text before an excluded feature. Translate it for your locale.
   * @default "Not included:"
   */
  excludedLabel?: string;
  /**
   * Semantic level of the plan name.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6;
}

/** A plan card: name, price, description, feature checklist and call to action. */
export const PricingPlan = forwardRef<HTMLLIElement, PricingPlanProps>(function PricingPlan(
  {
    name,
    price,
    yearlyPrice,
    period = "/month",
    yearlyPeriod = "/year",
    description,
    features,
    cta,
    featured = false,
    featuredLabel = "Most popular",
    includedLabel = "Included:",
    excludedLabel = "Not included:",
    level = 3,
    className,
    ...rest
  },
  ref,
) {
  const switchesPeriod = yearlyPrice !== undefined;
  return (
    <li
      ref={ref}
      className={cx("jp-pricing-plan", className)}
      data-featured={featured ? "" : undefined}
      {...rest}
    >
      <div className="jp-pricing-plan__head">
        <Heading level={level} size="xl" className="jp-pricing-plan__name">
          {name}
        </Heading>
        {featured ? (
          <Badge tone="accent" variant="solid" size="sm">
            {featuredLabel}
          </Badge>
        ) : null}
      </div>
      {description ? <p className="jp-pricing-plan__description">{description}</p> : null}
      <p className="jp-pricing-plan__price">
        <span
          className="jp-pricing-plan__figure"
          data-billing={switchesPeriod ? "monthly" : undefined}
        >
          <span className="jp-pricing-plan__amount">{price}</span>
          <span className="jp-pricing-plan__period">{period}</span>
        </span>
        {switchesPeriod ? (
          <span className="jp-pricing-plan__figure" data-billing="yearly">
            <span className="jp-pricing-plan__amount">{yearlyPrice}</span>
            <span className="jp-pricing-plan__period">{yearlyPeriod}</span>
          </span>
        ) : null}
      </p>
      {cta ? <div className="jp-pricing-plan__cta">{cta}</div> : null}
      {features?.length ? (
        <ul className="jp-pricing-plan__features">
          {features.map(({ label, included = true }) => (
            <li
              key={label}
              className="jp-pricing-plan__feature"
              data-included={included ? "" : undefined}
            >
              <span className="jp-pricing-plan__marker" aria-hidden="true">
                {included ? <CheckIcon /> : <CloseIcon />}
              </span>
              <VisuallyHidden>{included ? includedLabel : excludedLabel}</VisuallyHidden>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
});
