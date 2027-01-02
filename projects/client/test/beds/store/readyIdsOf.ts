import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import type { Observable } from 'rxjs';

type IdentifiedEntry = { id: number } | { show: { id: number } };

type ListReading = Readonly<{
  status: SectionStatus<ReadonlyArray<{ entry: IdentifiedEntry }>>;
}>;

// Each entry's own id, or its show's where it has none, as a show's progress.
export async function readyIdsOf(reading: Observable<ListReading>) {
  const ready = await nextOf(statusOf(reading), 'ready');

  return ready.data.map(({ entry }) =>
    'id' in entry ? entry.id : entry.show.id
  );
}
