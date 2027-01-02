import { MOVIE_PATH } from '#mocks/data/navigation/MOVIE_PATH.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { createStateWriter } from '#test/beds/svelte/createStateWriter.svelte.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { useLatePick } from './useLatePick.ts';

type Key = 'official' | 'personal' | 'me';

const KEYS: ReadonlyArray<Key> = ['official', 'personal', 'me'];

const renderPick = (fallback?: Key) =>
  renderStore(() =>
    useLatePick({
      param: 'lists',
      offer: () => fallback && { keys: KEYS, fallback },
    })
  );

describe('store: useLatePick', () => {
  it.each(
    [
      { search: '', shown: 'official', isDefault: true },
      { search: '?lists=official', shown: 'official', isDefault: true },
      { search: '?lists=personal', shown: 'personal', isDefault: false },
      { search: '?lists=me', shown: 'me', isDefault: false },
      { search: '?lists=all', shown: 'official', isDefault: true },
    ] as const,
  )(
    'should read $search as $shown when the default is official',
    async ({ search, shown, isDefault }) => {
      openAt(`${MOVIE_PATH}${search}`);
      const { pick } = await renderPick('official');

      expect(await readKnown(pick)).toEqual({ shown, isDefault });
    },
  );

  it('should show nothing until the keys are offered, then the pick of the URL', async () => {
    openAt(`${MOVIE_PATH}?lists=me`);
    const writer = createStateWriter();
    const { pick } = await renderStore(() =>
      useLatePick({
        param: 'lists',
        offer: () =>
          writer.writes === 1
            ? { keys: KEYS, fallback: 'official' }
            : undefined,
      })
    );
    const picks = collectDistinctStates(pick);

    flushSync(writer.write);
    flushSync(writer.write);

    expect(picks).toEqual([
      undefined,
      { shown: 'me', isDefault: false },
      undefined,
    ]);
  });

  it('should move to the new default when the offer changes', async () => {
    openAt(MOVIE_PATH);
    const writer = createStateWriter();
    const { pick } = await renderStore(() =>
      useLatePick({
        param: 'lists',
        offer: () => ({
          keys: KEYS,
          fallback: writer.writes === 0 ? 'official' : 'personal',
        }),
      })
    );
    const picks = collectDistinctStates(pick);

    flushSync(writer.write);

    expect(picks).toEqual([
      { shown: 'official', isDefault: true },
      { shown: 'personal', isDefault: true },
    ]);
  });

  it('should put a key off the default in the URL in one replace that keeps the rest', async () => {
    openAt(`${MOVIE_PATH}?actors=guest#lists`);
    const { select } = await renderPick('official');

    await select('personal');

    expectOneReplace();
    expect(lastReplace()).toBe(
      `${MOVIE_PATH}?actors=guest&lists=personal#lists`,
    );
  });

  it.each(['official', 'personal'] as const)(
    'should take the key out of the URL when %s, the default, is picked',
    async (key) => {
      openAt(`${MOVIE_PATH}?lists=${key}&actors=guest`);
      const { select } = await renderPick(key);

      await select(key);

      expect(lastReplace()).toBe(`${MOVIE_PATH}?actors=guest`);
    },
  );

  it('should put a key that is never the default in the URL', async () => {
    openAt(MOVIE_PATH);
    const { select } = await renderPick('official');

    await select('me');

    expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=me`);
  });

  it('should put the first key in the URL when the default is another', async () => {
    openAt(MOVIE_PATH);
    const { select } = await renderPick('personal');

    await select('official');

    expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=official`);
  });

  it('should write the key as given before the keys are offered', async () => {
    openAt(MOVIE_PATH);
    const { select } = await renderPick();

    await select('official');

    expect(lastReplace()).toBe(`${MOVIE_PATH}?lists=official`);
  });

  it('should land the last of two picks in a row, in one replace', async () => {
    followNavigations(MOVIE_PATH);
    const { pick, select } = await renderPick('official');

    await Promise.all([select('me'), select('personal')]);

    expectOneReplace();
    expect(await readKnown(pick)).toEqual({
      shown: 'personal',
      isDefault: false,
    });
  });
});
