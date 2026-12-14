import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import {
  type TargetCard,
  toWatchedCards,
  type WatchedCard,
} from '$lib/features/filters/toWatchedCards.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { WatchedFilter } from './useWatchedFilter.ts';

type UseWatchedCardsParams<C extends TargetCard> = {
  status: Observable<SectionStatus<ReadonlyArray<C>>>;
  watched: Observable<WatchedFilter | null>;
};

export function useWatchedCards<C extends TargetCard>(
  { status, watched }: UseWatchedCardsParams<C>,
): Observable<SectionStatus<ReadonlyArray<WatchedCard<C>>>> {
  const { historyStatus, dropped } = useUser();

  return combineLatest([status, historyStatus, dropped, watched]).pipe(
    map(([$status, $historyStatus, $dropped, filter]) =>
      toWatchedCards({
        status: $status,
        filter,
        historyStatus: $historyStatus,
        dropped: $dropped,
        isEmpty,
      })
    ),
  );
}
