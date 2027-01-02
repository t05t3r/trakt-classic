import { goto } from '$app/navigation';
import { page } from '$app/state';
import { pageState } from '#test/mocks/pageState.svelte.ts';
import {
  EYE_STATES,
  type EyeState,
  type EyeStates,
} from '#lib/features/filters/EYE_STATES.ts';
import { ANY_VALUE } from '#lib/features/view-params/ANY_VALUE.ts';
import { useViewParam } from '#lib/features/view-params/stores/useViewParam.ts';
import { withEyeStates } from '#test/beds/filters/withEyeStates.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { holdFirstNavigation } from '#test/beds/url/holdFirstNavigation.ts';
import { landNavigations } from '#test/beds/url/landNavigations.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { describe, expect, it, vi } from 'vitest';
import { useWatchedFilter } from './useWatchedFilter.ts';

const HIDE_X = { param: 'hide_x', value: 'on' };

describe('store: useWatchedFilter', () => {
  it.each<{ search: string; states: EyeStates }>([
    { search: '', states: {} },
    { search: '?fade=watched', states: { watched: 'fade' } },
    { search: '?hide=watched', states: { watched: 'hide' } },
    { search: '?fade=watched&hide=watched', states: { watched: 'hide' } },
    { search: '?fade=collected&hide=all', states: {} },
    {
      search: '?fade=rated,watched&hide=dropped',
      states: { watched: 'fade', dropped: 'hide', rated: 'fade' },
    },
    {
      search: '?fade=rated&hide=dropped,watched',
      states: { watched: 'hide', dropped: 'hide', rated: 'fade' },
    },
    {
      search: '?fade=rated&hide=dropped',
      states: { dropped: 'hide', rated: 'fade' },
    },
    {
      search: '?fade=watched,rated&hide=rated,dropped,collected',
      states: { watched: 'fade', dropped: 'hide', rated: 'hide' },
    },
  ])('should read $search as $states', async ({ search, states }) => {
    openAt(`/shows/silo${search}`);
    const { states: reading } = await renderStore(() => useWatchedFilter());

    expect(await readKnown(reading)).toEqual(states);
  });

  it.each<{ search: string; hidden: EyeStates }>([
    { search: '', hidden: {} },
    { search: '?fade=watched', hidden: {} },
    { search: '?hide=watched', hidden: { watched: 'hide' } },
    { search: '?fade=watched&hide=watched', hidden: { watched: 'hide' } },
    { search: '?hide=dropped', hidden: {} },
    { search: '?hide=dropped,watched', hidden: { watched: 'hide' } },
  ])(
    'should read $search as hiding $hidden where Watched alone repages',
    async ({ search, hidden }) => {
      openAt(`/shows/silo${search}`);
      const { hidden: reading } = await renderStore(() =>
        useWatchedFilter({ repaging: ['watched'] })
      );

      expect(await readKnown(reading)).toEqual(hidden);
    },
  );

  it('should emit the states once per change of their set', async () => {
    followNavigations('/shows/silo', '?fade=watched,rated');
    const { params, watched } = await renderStore(() => ({
      params: useViewParam({ fade: ANY_VALUE }),
      watched: useWatchedFilter(),
    }));
    const seen = collectStates(watched.states);

    await params.set({ fade: 'rated,watched' });
    await waitNegativeClaim();
    await watched.set(withEyeStates({ watched: 'hide' }));

    await vi.waitFor(() =>
      expect(seen).toEqual([
        { watched: 'fade', rated: 'fade' },
        { watched: 'hide', rated: 'fade' },
      ])
    );
  });

  it('should emit no change of hiding on a fade toggle', async () => {
    followNavigations('/shows/silo');
    const { states, hidden, set } = await renderStore(() =>
      useWatchedFilter({ repaging: ['watched'] })
    );
    const seen = collectStates(hidden);

    await set(withEyeStates({ watched: 'fade' }));
    await vi.waitFor(async () =>
      expect(await readKnown(states)).toEqual({ watched: 'fade' })
    );
    await waitNegativeClaim();

    expect(seen).toEqual([{}]);
  });

  it.each<
    {
      name: string;
      repaging: ReadonlyArray<EyeState> | undefined;
      hidden: EyeStates;
    }
  >([
    { name: 'none by default', repaging: undefined, hidden: {} },
    {
      name: 'every hidden state among them all',
      repaging: EYE_STATES,
      hidden: { watched: 'hide', dropped: 'hide' },
    },
    {
      name: 'none for a state that is faded or off',
      repaging: ['rated', 'released'],
      hidden: {},
    },
  ])(
    'should give the hidden states it repages on: $name',
    async ({ repaging, hidden }) => {
      openAt('/shows/silo?fade=rated&hide=dropped,watched');
      const { hidden: reading } = await renderStore(() =>
        useWatchedFilter({ repaging })
      );

      expect(await readKnown(reading)).toEqual(hidden);
    },
  );

  it('should set fade in one replace that clears hide', async () => {
    openAt('/shows/silo?hide=watched#seasons');
    const { set } = await renderStore(() => useWatchedFilter());

    await set(withEyeStates({ watched: 'fade' }));

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/shows/silo?fade=watched#seasons');
  });

  it('should set hide in one replace that clears fade', async () => {
    openAt('/shows/silo?fade=watched');
    const { set } = await renderStore(() => useWatchedFilter());

    await set(withEyeStates({ watched: 'hide' }));

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/shows/silo?hide=watched');
  });

  it('should clear both when Watched is turned off', async () => {
    openAt('/shows/silo?fade=watched&hide=watched&page=2');
    const { set } = await renderStore(() => useWatchedFilter());

    await set(withEyeStates({ watched: undefined }));

    expect(lastReplace()).toBe('/shows/silo?page=2');
  });

  it.each<{ search: string; to: EyeStates; next: string }>([
    {
      search: '?fade=rated&hide=watched,dropped',
      to: { watched: 'fade' },
      next: '?fade=watched,rated&hide=dropped',
    },
    {
      search: '?fade=watched,rated&hide=dropped',
      to: { watched: 'hide' },
      next: '?fade=rated&hide=watched,dropped',
    },
    {
      search: '?fade=watched,rated&hide=dropped',
      to: { watched: undefined },
      next: '?fade=rated&hide=dropped',
    },
    {
      search: '?fade=watched,rated&hide=dropped',
      to: { rated: 'hide', dropped: undefined },
      next: '?fade=watched&hide=rated',
    },
  ])(
    'should replace $search with $next on setting $to',
    async ({ search, to, next }) => {
      openAt(`/shows/silo${search}`);
      const { set } = await renderStore(() => useWatchedFilter());

      await set(withEyeStates(to));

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

    await Promise.all([
      params.set({ hide: 'dropped' }),
      watched.set(withEyeStates({ watched: 'hide' })),
    ]);

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/shows/silo?hide=watched,dropped');
  });

  it('should land both of two quick presses, and the page drop of the first, in one replace', async () => {
    openAt('/shows/silo?page=3');
    const { set } = await renderStore(() =>
      useWatchedFilter({ repaging: EYE_STATES })
    );

    await Promise.all([
      set(withEyeStates({ dropped: 'hide' })),
      set(withEyeStates({ rated: 'fade' })),
    ]);

    expectOneReplace();
    expect(lastReplace()).toBe('/shows/silo?fade=rated&hide=dropped');
  });

  it('should add a press made while the one before is in flight', async () => {
    openAt('/shows/silo');
    const held = holdFirstNavigation();
    const { set } = await renderStore(() => useWatchedFilter());

    const first = set(withEyeStates({ dropped: 'hide' }));
    await vi.waitFor(() => expect(goto).toHaveBeenCalledOnce());
    const second = set(withEyeStates({ rated: 'fade' }));
    held.resolve();
    await Promise.all([first, second]);

    expect(goto).toHaveBeenCalledTimes(2);
    expect(lastReplace()).toBe('/shows/silo?hide=dropped&fade=rated');
  });

  it("should keep the history entry's state", async () => {
    const state: App.PageState = { stepReveal: { step: 3 } };
    landNavigations();
    openAt('/shows/silo');
    const { set } = await renderStore(() => useWatchedFilter());
    pageState.current = state;

    await set(withEyeStates({ watched: 'hide' }));

    expect(lastReplace()).toBe('/shows/silo?hide=watched');
    expect(page.state).toEqual(state);
  });

  describe('the page', () => {
    type PageCase = { search: string; to: EyeStates; next: string };

    describe.each<
      { name: string; repaging?: ReadonlyArray<EyeState>; cases: PageCase[] }
    >([
      {
        name: 'where Watched alone repages',
        repaging: ['watched'],
        cases: [
          {
            search: '?show=12&page=3',
            to: { watched: 'hide' },
            next: '?show=12&hide=watched',
          },
          {
            search: '?show=12&fade=watched&page=3',
            to: { watched: 'hide' },
            next: '?show=12&hide=watched',
          },
          {
            search: '?show=12&hide=watched&page=3',
            to: { watched: 'fade' },
            next: '?show=12&fade=watched',
          },
          {
            search: '?show=12&hide=watched&page=3',
            to: { watched: undefined },
            next: '?show=12',
          },
          {
            search: '?show=12&page=3',
            to: { watched: 'fade' },
            next: '?show=12&page=3&fade=watched',
          },
          {
            search: '?show=12&fade=watched&page=3',
            to: { watched: undefined },
            next: '?show=12&page=3',
          },
          {
            search: '?show=12&hide=watched&page=3',
            to: { dropped: 'hide' },
            next: '?show=12&hide=watched,dropped&page=3',
          },
        ],
      },
      {
        name: 'where every state repages',
        repaging: EYE_STATES,
        cases: [
          {
            search: '?hide=watched&page=3',
            to: { dropped: 'hide' },
            next: '?hide=watched,dropped',
          },
          {
            search: '?hide=watched,dropped&page=3',
            to: { dropped: 'fade' },
            next: '?hide=watched&fade=dropped',
          },
          {
            search: '?hide=watched&page=3',
            to: { dropped: 'fade' },
            next: '?hide=watched&page=3&fade=dropped',
          },
        ],
      },
      {
        name: 'where no state repages',
        cases: [
          {
            search: '?page=3',
            to: { watched: 'hide', dropped: 'hide' },
            next: '?page=3&hide=watched,dropped',
          },
          {
            search: '?hide=watched&page=3',
            to: { watched: undefined },
            next: '?page=3',
          },
        ],
      },
    ])('$name', ({ repaging, cases }) => {
      it.each(cases)(
        'should replace $search with $next on setting $to',
        async ({ search, to, next }) => {
          openAt(`/shows/silo${search}`);
          const { set } = await renderStore(() =>
            useWatchedFilter({ repaging })
          );

          await set(withEyeStates(to));

          expectOneReplace();
          expect(lastReplace()).toBe(`/shows/silo${next}`);
        },
      );
    });
  });

  describe('with a hide param of its own', () => {
    it.each<{ search: string; states: EyeStates }>([
      { search: '', states: {} },
      { search: '?fade=watched', states: { watched: 'fade' } },
      { search: '?hide_x=on', states: { watched: 'hide' } },
      { search: '?fade=watched&hide_x=on', states: { watched: 'hide' } },
      { search: '?hide=watched', states: {} },
      { search: '?hide_x=1', states: {} },
      {
        search: '?hide_x=on&hide=dropped&fade=rated',
        states: { watched: 'hide', dropped: 'hide', rated: 'fade' },
      },
      {
        search: '?fade=rated&hide=watched,dropped&hide_x=on',
        states: { watched: 'hide', dropped: 'hide', rated: 'fade' },
      },
    ])('should read $search as $states', async ({ search, states }) => {
      openAt(`/shows/silo${search}`);
      const { states: reading } = await renderStore(() =>
        useWatchedFilter({ hide: HIDE_X })
      );

      expect(await readKnown(reading)).toEqual(states);
    });

    it('should keep the other states on setting hide', async () => {
      openAt('/shows/silo?fade=watched,rated&hide=dropped');
      const { set } = await renderStore(() =>
        useWatchedFilter({ hide: HIDE_X })
      );

      await set(withEyeStates({ watched: 'hide' }));

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe(
        '/shows/silo?fade=rated&hide=dropped&hide_x=on',
      );
    });

    it('should set fade in one replace that clears hide_x', async () => {
      openAt('/shows/silo?hide_x=on');
      const { set } = await renderStore(() =>
        useWatchedFilter({ hide: HIDE_X })
      );

      await set(withEyeStates({ watched: 'fade' }));

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe('/shows/silo?fade=watched');
    });

    it('should set hide in one replace that clears fade and a Watched left in hide', async () => {
      openAt('/shows/silo?fade=watched&hide=watched');
      const { set } = await renderStore(() =>
        useWatchedFilter({ hide: HIDE_X })
      );

      await set(withEyeStates({ watched: 'hide' }));

      expect(goto).toHaveBeenCalledOnce();
      expect(lastReplace()).toBe('/shows/silo?hide_x=on');
    });

    it('should clear both when Watched is turned off', async () => {
      openAt('/shows/silo?fade=watched&hide_x=on&page=2');
      const { set } = await renderStore(() =>
        useWatchedFilter({ hide: HIDE_X })
      );

      await set(withEyeStates({ watched: undefined }));

      expect(lastReplace()).toBe('/shows/silo?page=2');
    });
  });
});
