import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { filter, firstValueFrom, type Observable } from 'rxjs';

export function readyReadingOf<
  R extends Readonly<{ status: SectionStatus<unknown> }>,
>(reading: Observable<R>): Promise<R> {
  return firstValueFrom(
    reading.pipe(filter(({ status }) => status.kind === 'ready')),
  );
}
