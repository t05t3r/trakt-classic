import { goto } from '$app/navigation';
import { usePageParam } from '$lib/features/view-params/stores/usePageParam.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { MOVIE_PATH } from '$mocks/data/navigation/MOVIE_PATH.ts';
import { SHOW_PATH } from '$mocks/data/navigation/SHOW_PATH.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { holdFirstNavigation } from '$test/beds/url/holdFirstNavigation.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, it, vi } from 'vitest';
import { useCommentLanguage } from './useCommentLanguage.ts';

const STORAGE_KEY = 'trakt-comment-language';

const storePick = (stored: string) =>
  safeLocalStorage.setItem(STORAGE_KEY, stored);

describe('store: useCommentLanguage', () => {
  describe('reading', () => {
    it.each([
      { search: '', stored: null, language: 'en' },
      { search: '', stored: 'fr', language: 'fr' },
      { search: '', stored: 'all', language: 'all' },
      { search: '', stored: 'ru', language: 'en' },
      { search: '', stored: '', language: 'en' },
      { search: '?language=de', stored: null, language: 'de' },
      { search: '?language=de', stored: 'fr', language: 'de' },
      { search: '?language=all', stored: 'fr', language: 'all' },
      { search: '?language=en', stored: 'fr', language: 'en' },
      { search: '?language=ru', stored: 'fr', language: 'fr' },
      { search: '?language=ru', stored: null, language: 'en' },
    ])(
      'should read $search with $stored stored as $language',
      async ({ search, stored, language }) => {
        if (stored !== null) storePick(stored);
        openAt(`${SHOW_PATH}${search}`);
        const { language: reading } = await renderStore(useCommentLanguage);

        expect(await readKnown(reading)).toBe(language);
      },
    );
  });

  describe('a pick', () => {
    it.each(
      [
        { from: '', pick: 'fr', to: '?language=fr' },
        { from: '?language=de', pick: 'all', to: '?language=all' },
        { from: '?language=de&fade=watched', pick: 'en', to: '?fade=watched' },
      ] as const,
    )(
      'should go from $from to $to for $pick, and be stored',
      async ({ from, pick, to }) => {
        openAt(`${SHOW_PATH}${from}`);
        const { select } = await renderStore(useCommentLanguage);

        await select(pick);

        expectOneReplace();
        expect(lastReplace()).toBe(`${SHOW_PATH}${to}`);
        expect(safeLocalStorage.getItem(STORAGE_KEY)).toBe(pick);
      },
    );

    it('should show in a new store with no language in the URL, as on another page', async () => {
      openAt(SHOW_PATH);
      const { select } = await renderStore(useCommentLanguage);
      await select('fr');

      openAt(MOVIE_PATH);
      const { language } = await renderStore(useCommentLanguage);

      expect(await readKnown(language)).toBe('fr');
    });

    it('should show English over another stored pick, with nothing to replace', async () => {
      storePick('fr');
      openAt(SHOW_PATH);
      const { language, select } = await renderStore(useCommentLanguage);
      const reads = collectStates(language);

      await select('en');

      expect(goto).not.toHaveBeenCalled();
      expect(reads).toEqual(['fr', 'en']);
    });

    it("should go from the URL's language to English with no other between, whatever was stored", async () => {
      storePick('fr');
      followNavigations(SHOW_PATH, '?language=de');
      const { language, select } = await renderStore(useCommentLanguage);
      const reads = collectStates(language);

      await select('en');

      expect(reads).toEqual(['de', 'en']);
    });

    it('should show once its replace lands, not before', async () => {
      const held = holdFirstNavigation();
      openAt(SHOW_PATH);
      const { language, select } = await renderStore(useCommentLanguage);
      const reads = collectStates(language);

      const selected = select('fr');
      await vi.waitFor(() => expect(goto).toHaveBeenCalledOnce());
      await waitNegativeClaim();
      expect(reads).toEqual(['en']);
      held.resolve();
      await selected;

      expect(reads).toEqual(['en', 'fr']);
    });
  });

  it('should drop the page in the replace a pick makes', async () => {
    openAt(`${SHOW_PATH}?page=3`);
    const { select, withPageDropped } = await renderStore(() => ({
      ...useCommentLanguage(),
      ...usePageParam(),
    }));

    await withPageDropped(select('fr'));

    expectOneReplace();
    expect(lastReplace()).toBe(`${SHOW_PATH}?language=fr`);
  });

  describe('"Show all languages"', () => {
    it('should put all in the URL and keep the stored pick', async () => {
      storePick('fr');
      openAt(`${SHOW_PATH}?language=de`);
      const { showAll } = await renderStore(useCommentLanguage);

      await showAll();

      expectOneReplace();
      expect(lastReplace()).toBe(`${SHOW_PATH}?language=all`);
      expect(safeLocalStorage.getItem(STORAGE_KEY)).toBe('fr');
    });

    it('should show every language', async () => {
      followNavigations(SHOW_PATH);
      const { language, showAll } = await renderStore(useCommentLanguage);
      const reads = collectStates(language);

      await showAll();

      expect(reads).toEqual(['en', 'all']);
    });
  });
});
