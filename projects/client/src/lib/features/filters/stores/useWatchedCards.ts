import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { EyedRows } from '$lib/features/filters/applyEye.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import {
  toWatchedCards,
  type WatchedCard,
} from '$lib/features/filters/toWatchedCards.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import { type TargetCard, useEyeJudge } from './useEyeJudge.ts';

type UseWatchedCardsParams<C extends TargetCard> = {
  status: Observable<SectionStatus<ReadonlyArray<C>>>;
  states: Observable<EyeStates>;
};

export function useWatchedCards<C extends TargetCard>(
  { status, states }: UseWatchedCardsParams<C>,
): Observable<EyedRows<WatchedCard<C>>> {
  return combineLatest([status, useEyeJudge<C>(states), useUser().dropped])
    .pipe(
      map(([$status, { judge }, $dropped]) =>
        toWatchedCards({ status: $status, judge, dropped: $dropped })
      ),
    );
}
