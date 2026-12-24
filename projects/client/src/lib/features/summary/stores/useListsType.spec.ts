import { MOVIE_PATH } from '$mocks/data/navigation/MOVIE_PATH.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, it } from 'vitest';
import { useListsType } from './useListsType.ts';

describe('store: useListsType', () => {
  it.each([
    { search: '', pick: null },
    { search: '?lists=official', pick: 'official' },
    { search: '?lists=personal', pick: 'personal' },
    { search: '?lists=me', pick: 'me' },
    { search: '?lists=all', pick: null },
  ])('should read $search as $pick', async ({ search, pick }) => {
    openAt(`${MOVIE_PATH}${search}`);
    const { pick: reading } = await renderStore(() => useListsType());

    expect(await readKnown(reading)).toBe(pick);
  });

  it('should put a type off the default in the URL in one replace that keeps the rest', async () => {
    openAt(`${MOVIE_PATH}?actors=guest#lists`);
    const { select } = await renderStore(() => useListsType());

    await select('personal', 'official');

    expectOneReplace();
    expect(lastReplace()).toBe(
      `${MOVIE_PATH}?actors=guest&lists=personal#lists`,
    );
  });

  it.each(
    [
      { pick: 'official', fallback: 'official' },
      { pick: 'personal', fallback: 'personal' },
    ] as const,
  )(
    'should take the type out of the URL when $pick, the default, is picked',
    async ({ pick, fallback }) => {
      openAt(`${MOVIE_PATH}?lists=${pick}&actors=guest`);
      const { select } = await renderStore(() => useListsType());

      await select(pick, fallback);

      expect(lastReplace()).toBe(`${MOVIE_PATH}?actors=guest`);
    },
  );

  it('should put Mine in the URL, which is never the default', async () => {
    openAt(MOVIE_PATH);
    const { select } = await renderStore(() => useListsType());

    await select('me', 'official');

    expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=me`);
  });

  it('should put Official in the URL on a title whose default is Personal', async () => {
    openAt(MOVIE_PATH);
    const { select } = await renderStore(() => useListsType());

    await select('official', 'personal');

    expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=official`);
  });
});
