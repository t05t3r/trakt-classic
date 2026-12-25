import { goto } from '$app/navigation';
import { ANY_VALUE } from '$lib/features/view-params/ANY_VALUE.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, it, vi } from 'vitest';
import { useWatchedFilter } from './useWatchedFilter.ts';

const HIDE_X = { param: 'hide_x', value: 'on' };

describe('store: useWatchedFilter', () => {
  it.each([
    { search: '', filter: null },
    { search: '?fade=watched', filter: 'fade' },
    { search: '?hide=watched', filter: 'hide' },
    { search: '?fade=collected&hide=all', filter: null },
    { search: '?fade=rated,watched&hide=dropped', filter: 'fade' },
    { search: '?fade=rated&hide=dropped,watched', filter: 'hide' },
    { search: '?fade=rated&hide=dropped', filter: null },
  ])('should read $search as $filter', async ({ search, filter }) => {
    openAt(`/shows/silo${search}`);
    const { filter: reading } = await renderStore(() => useWatchedFilter());

    expect(await readKnown(reading)).toBe(filter);
  });

  it.each([
    { search: '', hides: false },
    { search: '?fade=watched', hides: false },
    { search: '?hide=watched', hides: true },
    { search: '?fade=watched&hide=watched', hides: true },
    { search: '?hide=dropped', hides: false },
    { search: '?hide=dropped,watched', hides: true },
  ])('should read $search as hiding: $hides', async ({ search, hides }) => {
    openAt(`/shows/silo${search}`);
    const { hides: reading } = await renderStore(() => useWatchedFilter());

    expect(await readKnown(reading)).toBe(hides);
  });

  it('should read every state the URL holds', async () => {
    openAt('/shows/silo?fade=watched,rated&hide=rated,dropped,collected');
    const { states } = await renderStore(() => useWatchedFilter());

    expect(await readKnown(states)).toEqual({
      watched: 'fade',
      rated: 'hide',
      dropped: 'hide',
    });
  });

  it('should emit the states once per change of their set', async () => {
    followNavigations('/shows/silo', '?fade=watched,rated');
    const { params, watched } = await renderStore(() => ({
      params: useViewParam({ fade: ANY_VALUE }),
      watched: useWatchedFilter(),
    }));
    const seen = collectStates(watched.states);

    await params.set({ fade: 'rated,watched' });
    await waitNegativeClaim();
    await watched.set('hide');

    await vi.waitFor(() =>
      expect(seen).toEqual([
        { watched: 'fade', rated: 'fade' },
        { watched: 'hide', rated: 'fade' },
      ])
    );
  });

  it('should emit no change of hiding on a fade toggle', async () => {
    followNavigations('/shows/silo');
    const { filter, hides, set } = await renderStore(() => useWatchedFilter());
    const seen = collectStates(hides);

    await set('fade');
    await vi.waitFor(async () => expect(await readKnown(filter)).toBe('fade'));
    await waitNegativeClaim();

    expect(seen).toEqual([false]);
  });

  it('should read hide when the URL holds both', async () => {
    openAt('/shows/silo?fade=watched&hide=watched');
    const { filter } = await renderStore(() => useWatchedFilter());

    expect(await readKnown(filter)).toBe('hide');
  });

  it('should set fade in one replace that clears hide', async () => {
    openAt('/shows/silo?hide=watched#seasons');
    const { set } = await renderStore(() => useWatchedFilter());

    await set('fade');

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/shows/silo?fade=watched#seasons');
  });

  it('should set hide in one replace that clears fade', async () => {
    openAt('/shows/silo?fade=watched');
    const { set } = await renderStore(() => useWatchedFilter());

    await set('hide');

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/shows/silo?hide=watched');
  });

  it('should clear both when set to null', async () => {
    openAt('/shows/silo?fade=watched&hide=watched&page=2');
    const { set } = await renderStore(() => useWatchedFilter());

    await set(null);

    expect(lastReplace()).toBe('/shows/silo?page=2');
  });

  it.each(
    [
      {
        search: '?fade=rated&hide=watched,dropped',
        filter: 'fade',
        next: '?fade=watched,rated&hide=dropped',
      },
      {
        search: '?fade=watched,rated&hide=dropped',
        filter: 'hide',
        next: '?fade=rated&hide=watched,dropped',
      },
      {
        search: '?fade=watched,rated&hide=dropped',
        filter: null,
        next: '?fade=rated&hide=dropped',
      },
    ] as const,
  )(
    'should replace $search with $next on setting $filter',
    async ({ search, filter, next }) => {
      openAt(`/shows/silo${search}`);
      const { set } = await renderStore(() => useWatchedFilter());

      await set(filter);

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe(`/shows/silo${next}`);
    },
  );

  it('should keep a state that a write still waiting adds', async () => {
    openAt('/shows/silo?fade=watched');
    const { params, watched } = await renderStore(() => ({
      params: useViewParam({ hide: ANY_VALUE }),
      watched: useWatchedFilter(),
    }));

    await Promise.all([params.set({ hide: 'dropped' }), watched.set('hide')]);

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/shows/silo?hide=watched,dropped');
  });

  describe('with a hide param of its own', () => {
    it.each([
      { search: '', filter: null },
      { search: '?fade=watched', filter: 'fade' },
      { search: '?hide_x=on', filter: 'hide' },
      { search: '?hide=watched', filter: null },
      { search: '?hide_x=1', filter: null },
      { search: '?hide_x=on&hide=dropped&fade=rated', filter: 'hide' },
    ])('should read $search as $filter', async ({ search, filter }) => {
      openAt(`/shows/silo${search}`);
      const { filter: reading } = await renderStore(() =>
        useWatchedFilter(HIDE_X)
      );

      expect(await readKnown(reading)).toBe(filter);
    });

    it('should read hide when the URL holds both', async () => {
      openAt('/shows/silo?fade=watched&hide_x=on');
      const { filter } = await renderStore(() => useWatchedFilter(HIDE_X));

      expect(await readKnown(filter)).toBe('hide');
    });

    it('should read the other states from fade and hide', async () => {
      openAt('/shows/silo?fade=rated&hide=watched,dropped&hide_x=on');
      const { states } = await renderStore(() => useWatchedFilter(HIDE_X));

      expect(await readKnown(states)).toEqual({
        watched: 'hide',
        rated: 'fade',
        dropped: 'hide',
      });
    });

    it('should keep the other states on setting hide', async () => {
      openAt('/shows/silo?fade=watched,rated&hide=dropped');
      const { set } = await renderStore(() => useWatchedFilter(HIDE_X));

      await set('hide');

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe(
        '/shows/silo?fade=rated&hide=dropped&hide_x=on',
      );
    });

    it('should set fade in one replace that clears hide_x', async () => {
      openAt('/shows/silo?hide_x=on');
      const { set } = await renderStore(() => useWatchedFilter(HIDE_X));

      await set('fade');

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe('/shows/silo?fade=watched');
    });

    it('should set hide in one replace that clears fade and a Watched left in hide', async () => {
      openAt('/shows/silo?fade=watched&hide=watched');
      const { set } = await renderStore(() => useWatchedFilter(HIDE_X));

      await set('hide');

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe('/shows/silo?hide_x=on');
    });

    it('should clear both when set to null', async () => {
      openAt('/shows/silo?fade=watched&hide_x=on&page=2');
      const { set } = await renderStore(() => useWatchedFilter(HIDE_X));

      await set(null);

      expect(lastReplace()).toBe('/shows/silo?page=2');
    });
  });
});
