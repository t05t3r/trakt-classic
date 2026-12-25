import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import { DEVS_CARD } from '$mocks/data/media-card/DEVS_CARD.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { DROPPED_URL } from '$mocks/data/users/DROPPED_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { describe, expect, it } from 'vitest';
import { useWatchedCards } from './useWatchedCards.ts';

type Card = { card: MediaCard };

const HERETIC_CARD: Card = {
  card: toMediaCard({ type: 'movie', movie: MovieHereticMappedMock }),
};

function watchedCards(
  cards: ReadonlyArray<Card>,
  states: EyeStates,
) {
  const status: SectionStatus<ReadonlyArray<Card>> = {
    kind: 'ready',
    data: cards,
  };

  return () => {
    const reading = useWatchedCards({
      status: valueObservable(status),
      states: valueObservable(states),
    });

    return { reading, status: statusOf(reading) };
  };
}

describe('store: useWatchedCards', () => {
  it("should fade a card the user's history holds under fade", async () => {
    const { status } = await renderSettledHistory(
      watchedCards([HERETIC_CARD], { watched: 'fade' }),
    );

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual([{ ...HERETIC_CARD, isFaded: true }]);
  });

  it.each<{ states: EyeStates; rows: ReadonlyArray<[string, boolean]> }>([
    { states: { dropped: 'fade' }, rows: [['show', true], ['movie', false]] },
    { states: { dropped: 'hide' }, rows: [['movie', false]] },
  ])(
    'should fade or hide a dropped show under $states',
    async ({ states, rows }) => {
      const { status } = await renderStore(
        watchedCards([DEVS_CARD, HERETIC_CARD], states),
      );

      const ready = await nextOf(status, 'ready');

      expect(ready.data.map(({ card, isFaded }) => [card.target.type, isFaded]))
        .toEqual(rows);
    },
  );

  it.each<{ states: EyeStates; url: string }>([
    { states: { watched: 'fade' }, url: WATCHED_MOVIES_URL },
    { states: { dropped: 'hide' }, url: DROPPED_URL },
  ])(
    'should read loading under $states until the store it needs is known',
    async ({ states, url }) => {
      const store = holdRequest({ method: 'get', url });
      const { status } = await renderStore(
        watchedCards([HERETIC_CARD], states),
      );
      const kinds = kindsOf(status);

      await store.requested;
      expect(kinds).toEqual(['loading']);
      store.release();
      await nextOf(status, 'ready');

      expect(kinds).toEqual(['loading', 'ready']);
    },
  );

  it.each([
    { name: 'a list hide empties', cards: [HERETIC_CARD], isEmptied: true },
    { name: 'a list that holds nothing', cards: [], isEmptied: false },
  ])(
    'should read $name as empty, emptied by hide: $isEmptied',
    async ({ cards, isEmptied }) => {
      const { reading, status } = await renderSettledHistory(
        watchedCards(cards, { watched: 'hide' }),
      );

      const readings = collectStates(reading);
      await nextOf(status, 'empty');

      expect(readings.at(-1)).toEqual({
        status: EMPTY_STATUS,
        isEmptiedByHide: isEmptied,
      });
    },
  );

  it("should carry a dropped show's date on the show's card", async () => {
    const { status, dropped } = await renderSettledHistory(() => ({
      ...watchedCards([DEVS_CARD], {})(),
      dropped: useUser().dropped,
    }));
    await readKnown(dropped);

    const ready = await nextOf(status, 'ready');

    expect(ready.data.map((card) => card.droppedAt)).toEqual([DROPPED_AT]);
  });
});
