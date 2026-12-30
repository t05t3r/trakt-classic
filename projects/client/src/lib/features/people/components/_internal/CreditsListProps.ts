import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CreditSortBy } from '$lib/features/people/CREDIT_SORT.ts';
import type { CreditRow } from '$lib/features/people/stores/useCreditsList.ts';

export type CreditsListProps = {
  status: SectionStatus<ReadonlyArray<CreditRow>>;
  sortBy: CreditSortBy;
  // The list goes back to its first step when this changes.
  resetOn: string;
};
