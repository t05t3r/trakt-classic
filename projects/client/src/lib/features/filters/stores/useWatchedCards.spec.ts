import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import { DEVS_CARD } from '$mocks/data/media-card/DEVS_CARD.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { describe, expect, it } from 'vitest';
import { useWatchedCards } from './useWatchedCards.ts';

type Card = { card: MediaCard };

const HERETIC_CARD: Card = {
  card: toMediaCard({ type: 'movie', movie: MovieHereticMappedMock }),
};

function watchedCards(
  cards: ReadonlyArray<Card>,
  filter: WatchedFilter | null,
) {
  const status: SectionStatus<ReadonlyArray<Card>> = {
    kind: 'ready',
    data: cards,
  };

  return () => ({
    status: useWatchedCards({
      status: valueObservable(status),
      watched: valueObservable(filter),
    }),
  });
}

describe('store: useWatchedCards', () => {
  it("should fade a card the user's history holds under fade", async () => {
    const { status } = await renderSettledHistory(
      watchedCards([HERETIC_CARD], 'fade'),
    );

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual([{ ...HERETIC_CARD, isFaded: true }]);
  });

  it('should read loading under a filter until the history is known', async () => {
    const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
    const { status } = await renderStore(watchedCards([HERETIC_CARD], 'fade'));
    const kinds = kindsOf(status);

    await history.requested;
    history.release();
    await nextOf(status, 'ready');

    expect(kinds).toEqual(['loading', 'ready']);
  });

  it('should read a list hide empties as empty', async () => {
    const { status } = await renderSettledHistory(
      watchedCards([HERETIC_CARD], 'hide'),
    );

    expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
  });

  it("should carry a dropped show's date on the show's card", async () => {
    const { status, dropped } = await renderSettledHistory(() => ({
      ...watchedCards([DEVS_CARD], null)(),
      dropped: useUser().dropped,
    }));
    await readKnown(dropped);

    const ready = await nextOf(status, 'ready');

    expect(ready.data.map((card) => card.droppedAt)).toEqual([DROPPED_AT]);
  });
});
