import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';

export function settledReading<
  R extends Readonly<{ status: SectionStatus<unknown> }>,
>(reading: R | undefined): R | undefined {
  return reading?.status.kind === 'loading' ? undefined : reading;
}
