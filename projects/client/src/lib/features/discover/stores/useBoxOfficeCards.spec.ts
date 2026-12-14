import { MOVIE_BOX_OFFICE_URL } from '$mocks/data/movies/MOVIE_BOX_OFFICE_URL.ts';
import { MoviesBoxOfficeMappedMock } from '$mocks/data/movies/mapped/MoviesBoxOfficeMappedMock.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import { useBoxOfficeCards } from './useBoxOfficeCards.ts';

describe('store: useBoxOfficeCards', () => {
  it('should give each movie a card captioned with its revenue, in the answer order', async () => {
    const status = await renderStore(() => useBoxOfficeCards());

    const { data } = await nextOf(status, 'ready');

    expect(data.map(({ card }) => [card.href, card.caption])).toEqual(
      MoviesBoxOfficeMappedMock.map(({ slug, revenue }) => [
        `/movies/${slug}`,
        { kind: 'revenue', amount: revenue },
      ]),
    );
  });

  it('should read empty when the box office has no movie', async () => {
    recordSearches(MOVIE_BOX_OFFICE_URL, []);
    const status = await renderStore(() => useBoxOfficeCards());

    expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
  });
});
