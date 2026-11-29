"use client";

import type { ReactNode } from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { Badge } from "../badge/badge.tsx";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/toggle-group.tsx";

export type BillingPeriod = "monthly" | "yearly";

export interface PricingPeriodProps {
  period: BillingPeriod | undefined;
  defaultPeriod: BillingPeriod;
  onPeriodChange: ((period: BillingPeriod) => void) | undefined;
  toggleLabel: string;
  monthlyLabel: string;
  yearlyLabel: string;
  yearlySavings: ReactNode;
  children: ReactNode;
}

/** Holds the billing period and exposes it as `data-period`, which the plans' CSS switches on. */
export function PricingPeriod({
  period: controlled,
  defaultPeriod,
  onPeriodChange,
  toggleLabel,
  monthlyLabel,
  yearlyLabel,
  yearlySavings,
  children,
}: PricingPeriodProps) {
  const [period, setPeriod] = useControllableState<BillingPeriod>({
    value: controlled,
    defaultValue: defaultPeriod,
    onChange: onPeriodChange,
  });

  return (
    <div className="jp-pricing-table__body" data-period={period}>
      <ToggleGroup
        aria-label={toggleLabel}
        className="jp-pricing-table__toggle"
        value={[period]}
        // Pressing the pressed item would clear the group; a period is always chosen.
        onValueChange={([next]) => {
          if (next === "monthly" || next === "yearly") setPeriod(next);
        }}
      >
        <ToggleGroupItem value="monthly">{monthlyLabel}</ToggleGroupItem>
        <ToggleGroupItem value="yearly">
          {yearlyLabel}
          {yearlySavings ? (
            <Badge tone="success" size="sm">
              {yearlySavings}
            </Badge>
          ) : null}
        </ToggleGroupItem>
      </ToggleGroup>
      {children}
    </div>
  );
}
