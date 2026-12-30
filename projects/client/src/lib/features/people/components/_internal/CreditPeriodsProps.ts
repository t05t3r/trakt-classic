import type { CreditPeriod } from '$lib/features/people/creditPeriods.ts';

export type CreditPeriodsProps = {
  periods: ReadonlyArray<CreditPeriod>;
  // The first year of the picked period, as text; empty for none.
  selected: string;
  // Off where a tooltip cannot be reached.
  hasHints: boolean;
  // Hands over the period to pick, empty to clear it.
  onPress: (period: string) => void;
};
