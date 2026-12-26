import { MOVIE_PATH } from '$mocks/data/navigation/MOVIE_PATH.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, it } from 'vitest';
import { useCommentsFilter } from './useCommentsFilter.ts';

describe('store: useCommentsFilter', () => {
  it.each([
    { search: '', sort: 'likes' },
    { search: '?comments=recent', sort: 'newest' },
    { search: '?comments=likes', sort: 'likes' },
  ])('should read $search as $sort', async ({ search, sort }) => {
    openAt(`${MOVIE_PATH}${search}`);
    const { filter } = await renderStore(useCommentsFilter);

    expect(await readKnown(filter)).toBe(sort);
  });

  it('should put Recent in the URL with one replace that keeps the rest', async () => {
    openAt(`${MOVIE_PATH}?fade=watched#comments`);
    const { select } = await renderStore(useCommentsFilter);

    await select('newest');

    expectOneReplace();
    expect(lastReplace()).toBe(
      `${MOVIE_PATH}?fade=watched&comments=recent#comments`,
    );
  });

  it('should take the filter out of the URL when Popular is picked', async () => {
    openAt(`${MOVIE_PATH}?comments=recent&fade=watched`);
    const { select } = await renderStore(useCommentsFilter);

    await select('likes');

    expect(lastReplace()).toBe(`${MOVIE_PATH}?fade=watched`);
  });

  it('should show a pick once its replace has landed', async () => {
    followNavigations(MOVIE_PATH);
    const { filter, select } = await renderStore(useCommentsFilter);
    const reads = collectStates(filter);

    await select('newest');

    expect(reads).toEqual(['likes', 'newest']);
  });
});
