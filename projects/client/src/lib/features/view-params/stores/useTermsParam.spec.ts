import { MOVIE_PATH } from '$mocks/data/navigation/MOVIE_PATH.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { goto } from '$app/navigation';
import { describe, expect, it } from 'vitest';
import { useTermsParam } from './useTermsParam.ts';

describe('store: useTermsParam', () => {
  it.each([
    { search: '', term: '' },
    { search: '?terms=', term: '' },
    { search: '?terms=%20%20', term: '' },
    { search: '?terms=lamb', term: 'lamb' },
    { search: '?terms=%20jackson%20lamb%20', term: 'jackson lamb' },
  ])('should read "$search" as "$term"', async ({ search, term }) => {
    openAt(`${MOVIE_PATH}${search}`);
    const { term: reading } = await renderStore(useTermsParam);

    expect(await readKnown(reading)).toBe(term);
  });

  it('should write a term trimmed, in one replace that keeps the rest', async () => {
    openAt(`${MOVIE_PATH}?sort=name,asc`);
    const { set } = await renderStore(useTermsParam);

    await set('  jackson lamb ');

    expectOneReplace();
    expect(lastReplace()).toBe(
      `${MOVIE_PATH}?sort=name,asc&terms=jackson+lamb`,
    );
  });

  it.each(['', '  '])('should take the term out for "%s"', async (term) => {
    openAt(`${MOVIE_PATH}?terms=lamb&sort=name,asc`);
    const { set } = await renderStore(useTermsParam);

    await set(term);

    expect(lastReplace()).toBe(`${MOVIE_PATH}?sort=name,asc`);
  });

  it('should leave the URL alone when no term is set and none is written', async () => {
    openAt(MOVIE_PATH);
    const { set } = await renderStore(useTermsParam);

    await set(' ');
    await waitNegativeClaim();

    expect(goto).not.toHaveBeenCalled();
  });
});
