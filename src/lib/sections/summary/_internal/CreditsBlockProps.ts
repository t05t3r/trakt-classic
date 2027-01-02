import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { CreditPeriod } from '#lib/features/people/creditPeriods.ts';
import type { CreditsReading } from '#lib/features/people/stores/useCreditsList.ts';
import type { PersonParams } from '#lib/features/people/stores/usePersonParams.ts';
import type { CreditBook } from '#lib/features/people/toCreditBook.ts';

export type CreditsBlockProps = {
  credits: SectionStatus<CreditBook>;
  params: Omit<PersonParams, 'origin'>;
  // Undefined until the credits are first read.
  list: CreditsReading | undefined;
  periods: ReadonlyArray<CreditPeriod>;
  // Takes the period to pick, empty to clear it.
  onPeriod: (period: string) => void;
};
