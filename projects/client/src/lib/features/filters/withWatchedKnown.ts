import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { WatchedFilter } from './stores/useWatchedFilter.ts';

type WithWatchedKnownParams<S> = {
  status: S;
  filter: WatchedFilter | null;
  known: SectionStatus<unknown>;
};

// Under a filter, an unknown watched state would show a watched item as unwatched.
export function withWatchedKnown<S extends SectionStatus<unknown>>(
  { status, filter, known }: WithWatchedKnownParams<S>,
): S | Extract<SectionStatus<never>, { kind: 'loading' | 'error' }> {
  if (filter === null) return status;
  if (known.kind === 'loading' || known.kind === 'error') return known;

  return status;
}
