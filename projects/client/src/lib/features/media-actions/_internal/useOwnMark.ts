import type { CreateInfiniteQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type { InvalidateActionOptions } from '$lib/requests/models/InvalidateAction.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import type { InfiniteData, QueryKey } from '@tanstack/query-core';
import { distinctUntilChanged, firstValueFrom, map } from 'rxjs';
import type { WriteTask } from './createWriteQueue.ts';
import type {
  PendingOverride,
  PendingOverrideKey,
} from './pendingOverrides.ts';
import { useOptimisticWrite } from './useOptimisticWrite.ts';
import { withPendingOverride } from './withPendingOverride.ts';

type OwnMarkProps<T, V> = {
  key: PendingOverrideKey;
  // Every mark the viewer has given of one kind, on whatever they gave it.
  query: CreateInfiniteQueryOptions<
    Paginatable<T>,
    Error,
    InfiniteData<Paginatable<T>>,
    QueryKey,
    number
  >;
  invalidation: InvalidateActionOptions;
  select: (marks: ReadonlyArray<T>) => V;
  fromOverride: (value: PendingOverride['value']) => V;
};

type OwnMarkWrite<V> = {
  value: V;
  task: WriteTask;
  // Moves the counts the write changes, and returns the undo of a write that does not land.
  step: () => () => void;
};

export function useOwnMark<T, V extends PendingOverride['value']>(
  { key, query, invalidation, select, fromOverride }: OwnMarkProps<T, V>,
) {
  const write = useOptimisticWrite().bind({
    keys: [key],
    invalidation,
    keepUntil: [query.queryKey],
    supersede: false,
  });
  // A failed read, a failed next page included, leaves the mark not known.
  const read = useSnapshotStatus(query, { select });
  const { value, isUpdating } = withPendingOverride({
    key,
    snapshot: read,
    fromSnapshot: (status): V | undefined =>
      status.kind === 'ready' ? status.data : undefined,
    fromOverride,
  });
  const isReadFailed = read.pipe(
    map((status) => status.kind === 'error'),
    distinctUntilChanged(),
  );

  // Presses run one at a time, so a refused or failed one puts back the steps it replaced.
  const press = async (
    plan: (current: V) => Promise<OwnMarkWrite<V>>,
  ): Promise<boolean> => {
    // A failed read is not known either; the press reads it again in place of a write.
    const status = await firstValueFrom(read);
    if (status.kind === 'error') {
      status.retry();
      return false;
    }
    // Not known yet, a press could give a mark the viewer already gave.
    const current = await firstValueFrom(value);
    if (current === undefined) return false;

    const { step, ...call } = await plan(current);
    const undo = step();
    const landed = await write(call);
    if (!landed) undo();
    return landed;
  };

  return { value, isUpdating, isReadFailed, press };
}
