import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { DEVS_SEARCH } from '$mocks/data/search/DEVS_SEARCH.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import { type RecentSearch, useRecentSearches } from './useRecentSearches.ts';

const SILO: RecentSearch = { term: 'silo', type: 'shows' };
const HERETIC: RecentSearch = { term: 'heretic', type: 'movies' };

const renderRecent = () => renderStore(useRecentSearches);

describe('store: useRecentSearches', () => {
  it('should start empty when nothing is stored', async () => {
    const { recent } = await renderRecent();

    expect(await readKnown(recent)).toEqual([]);
  });

  it('should list an added search first', async () => {
    const { recent, add } = await renderRecent();

    add(SILO);
    add(HERETIC);

    expect(await readKnown(recent)).toEqual([HERETIC, SILO]);
  });

  it('should keep the last five searches', async () => {
    const { recent, add } = await renderRecent();
    const searches = ['1', '2', '3', '4', '5', '6']
      .map((term): RecentSearch => ({ term, type: 'media' }));

    searches.forEach(add);

    expect(await readKnown(recent)).toEqual(searches.slice(1).toReversed());
  });

  it('should move a repeat to the top in its newest spelling, trimmed', async () => {
    const { recent, add } = await renderRecent();

    add(SILO);
    add(HERETIC);
    add({ term: ' SILO ', type: 'shows' });

    expect(await readKnown(recent)).toEqual([
      { term: 'SILO', type: 'shows' },
      HERETIC,
    ]);
  });

  it('should keep one term under two types as two searches', async () => {
    const { recent, add } = await renderRecent();

    add(SILO);
    add({ ...SILO, type: 'media' });

    expect(await readKnown(recent)).toEqual([{ ...SILO, type: 'media' }, SILO]);
  });

  it.each(['', '   '])('should ignore the empty term "%s"', async (term) => {
    const { recent, add } = await renderRecent();

    add(SILO);
    add({ term, type: 'shows' });

    expect(await readKnown(recent)).toEqual([SILO]);
  });

  it('should remove a search whatever its case, and only under its type', async () => {
    const { recent, add, remove } = await renderRecent();
    add(SILO);
    add({ ...SILO, type: 'media' });
    add(HERETIC);

    remove({ term: ' Silo ', type: 'shows' });

    expect(await readKnown(recent))
      .toEqual([HERETIC, { ...SILO, type: 'media' }]);
  });

  it('should restore the searches in a new store, as after a reload', async () => {
    const { add, remove } = await renderRecent();
    add(SILO);
    add(HERETIC);
    remove(SILO);

    const { recent } = await renderRecent();

    expect(await readKnown(recent)).toEqual([HERETIC]);
  });

  it('should keep a term another tab stored through an add and a removal', async () => {
    const tab = await renderRecent();
    const otherTab = await renderRecent();

    otherTab.add(HERETIC);
    tab.add(SILO);
    expect(await readKnown(tab.recent)).toEqual([SILO, HERETIC]);

    otherTab.add(DEVS_SEARCH);
    tab.remove(SILO);
    expect(await readKnown(tab.recent))
      .toEqual([DEVS_SEARCH, HERETIC]);
  });

  it.each([
    ['no JSON', 'silo'],
    ['no list', '{}'],
    ['a list with one bad search', JSON.stringify([SILO, { term: 'silo' }])],
    ['an unknown type', JSON.stringify([{ ...SILO, type: 'episodes' }])],
  ])(
    'should read %s as empty and replace it on the next add',
    async (_, stored) => {
      safeLocalStorage.setItem('trakt-recent-searches', stored);
      const { recent, add } = await renderRecent();
      const seen = collectStates(recent);

      add(HERETIC);

      expect(seen).toEqual([[], [HERETIC]]);
    },
  );

  it('should share one instance between two callers under one provider scope', async () => {
    const [first, second] = await renderStore(() => [
      useRecentSearches(),
      useRecentSearches(),
    ]);
    const seen = collectStates(second.recent);

    first.add(SILO);

    expect(seen).toEqual([[], [SILO]]);
  });
});
