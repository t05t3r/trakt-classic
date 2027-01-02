import { goto } from '$app/navigation';
import { page } from '$app/state';
import { pageState } from '#test/mocks/pageState.svelte.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { dispatchPageShow } from '#test/beds/url/dispatchPageShow.ts';
import { gotoCallsBeforeLanding } from '#test/beds/url/gotoCallsBeforeLanding.ts';
import { holdFirstNavigation } from '#test/beds/url/holdFirstNavigation.ts';
import { landNavigations } from '#test/beds/url/landNavigations.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { reloadFirstNavigation } from '#test/beds/url/reloadFirstNavigation.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import type { Observable } from 'rxjs';
import { describe, expect, expectTypeOf, it, onTestFinished, vi } from 'vitest';
import { useViewParam } from './useViewParam.ts';

const SPEC = {
  actors: { values: ['regular', 'guest'], fallback: 'regular' },
  comments: { values: ['likes', 'recent'], fallback: null },
};

const PREDICATE_SPEC = {
  season: {
    values: (value: string) => /^[1-9]$/.test(value),
    fallback: null,
  },
};

function renderViewParam() {
  return renderStore(() => useViewParam(SPEC));
}

function holdReplaces() {
  const held = Promise.withResolvers<void>();
  vi.mocked(goto).mockImplementation(() => held.promise);
  onTestFinished(() => {
    held.resolve();
    vi.mocked(goto).mockReset();
  });
  return held;
}

// The caller holds the replaces first, so the set stays in flight.
async function startFirstSet() {
  openAt('/movies/heretic-2024');
  const { set } = await renderViewParam();

  const first = set({ actors: 'guest' });
  await vi.waitFor(() => expect(goto).toHaveBeenCalledOnce());

  return { set, first };
}

describe('store: useViewParam', () => {
  describe('typing', () => {
    const typed = expectTypeOf(() =>
      useViewParam(
        {
          sort: { values: ['likes', 'items'], fallback: 'likes' },
          lists: { values: ['official', 'me'], fallback: null },
          ...PREDICATE_SPEC,
        } as const,
      )
    ).returns;

    it('should type a list of values as one of them or its fallback, and a predicate as any string', () => {
      typed.toHaveProperty('values').toEqualTypeOf<
        Observable<
          Readonly<{
            sort: 'likes' | 'items';
            lists: 'official' | 'me' | null;
            season: string | null;
          }>
        >
      >();
    });

    it('should set any string', () => {
      typed.toHaveProperty('set')
        .toBeCallableWith({ sort: 'any', lists: 'any', season: null });
    });
  });

  it('should read each key from the URL', async () => {
    openAt('/movies/heretic-2024?actors=guest&comments=recent');
    const { values } = await renderViewParam();

    expect(await readKnown(values)).toEqual({
      actors: 'guest',
      comments: 'recent',
    });
  });

  it('should read a missing key as its fallback', async () => {
    openAt('/movies/heretic-2024');
    const { values } = await renderViewParam();

    expect(await readKnown(values)).toEqual({
      actors: 'regular',
      comments: null,
    });
  });

  it('should read an unknown value as its fallback', async () => {
    openAt('/movies/heretic-2024?actors=crew&comments=oldest');
    const { values } = await renderViewParam();

    expect(await readKnown(values)).toEqual({
      actors: 'regular',
      comments: null,
    });
  });

  describe('with a predicate for its values', () => {
    it.each([
      { search: '?season=3', season: '3' },
      { search: '?season=0', season: null },
      { search: '?season=12', season: null },
      { search: '', season: null },
    ])('should read $search as $season', async ({ search, season }) => {
      openAt(`/shows/silo${search}`);
      const { values } = await renderStore(() => useViewParam(PREDICATE_SPEC));

      expect(await readKnown(values)).toEqual({ season });
    });

    it('should write a value its predicate accepts', async () => {
      openAt('/shows/silo');
      const { set } = await renderStore(() => useViewParam(PREDICATE_SPEC));

      await set({ season: '4' });

      expect(lastReplace()).toBe('/shows/silo?season=4');
    });
  });

  it('should replace the URL and keep the focus and the scroll', async () => {
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();

    await set({ actors: 'guest' });

    expect(goto).toHaveBeenCalledExactlyOnceWith(expect.any(URL), {
      replace: true,
      reset: false,
    });
    expect(lastReplace()).toBe('/movies/heretic-2024?actors=guest');
  });

  it('should omit a key set to its fallback', async () => {
    openAt('/movies/heretic-2024?actors=guest&comments=recent');
    const { set } = await renderViewParam();

    await set({ actors: 'regular', comments: null });

    expect(lastReplace()).toBe('/movies/heretic-2024');
  });

  it('should write several keys in one replace', async () => {
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();

    await set({ actors: 'guest', comments: 'likes' });

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe(
      '/movies/heretic-2024?actors=guest&comments=likes',
    );
  });

  it('should keep the other params and the hash', async () => {
    openAt('/movies/heretic-2024?page=2#comments');
    const { set } = await renderViewParam();

    await set({ actors: 'guest' });

    expect(lastReplace()).toBe(
      '/movies/heretic-2024?page=2&actors=guest#comments',
    );
  });

  it('should write a comma in a value as a literal comma', async () => {
    openAt('/shows/silo?page=2');
    const { set } = await renderStore(() =>
      useViewParam({
        seasons: { values: ['rating,desc'], fallback: null },
      })
    );

    await set({ seasons: 'rating,desc' });

    expect(lastReplace()).toBe('/shows/silo?page=2&seasons=rating,desc');
  });

  it('should keep both keys of two quick sets', async () => {
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();

    await Promise.all([set({ actors: 'guest' }), set({ comments: 'likes' })]);

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe(
      '/movies/heretic-2024?actors=guest&comments=likes',
    );
  });

  it('should drop a queued set once the pathname has changed', async () => {
    const held = holdReplaces();
    const { set, first } = await startFirstSet();
    const sets = Promise.all([first, set({ comments: 'likes' })]);
    openAt('/shows/silo?q=a%20b&flag');
    held.resolve();
    await sets;

    expect(goto).toHaveBeenCalledOnce();
    expect(lastReplace()).toBe('/movies/heretic-2024?actors=guest');
  });

  it('should replace a queued set by a set made on another page', async () => {
    const held = holdReplaces();
    const { set, first } = await startFirstSet();
    const queued = set({ comments: 'likes' });
    openAt('/shows/silo');
    const sets = Promise.all([first, queued, set({ actors: 'guest' })]);
    held.resolve();
    await sets;

    expect(goto).toHaveBeenCalledTimes(2);
    expect(lastReplace()).toBe('/shows/silo?actors=guest');
  });

  it('should run a set made during a navigation once it lands', async () => {
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();

    const calls = await gotoCallsBeforeLanding(() => set({ actors: 'guest' }));

    expect(calls).toBe(0);
    expect(lastReplace()).toBe('/movies/heretic-2024?actors=guest');
  });

  it('should run the sets made while a replace reloads the page once a bfcache restore brings it back', async () => {
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();
    const unloading = reloadFirstNavigation();

    void set({ comments: 'recent' });
    await unloading;
    const queued = set({ actors: 'guest' });
    dispatchPageShow({ persisted: true });
    await queued;
    const restored = lastReplace();
    await set({ comments: 'likes' });

    expect(restored).toBe('/movies/heretic-2024?actors=guest');
    expect(lastReplace()).toBe('/movies/heretic-2024?comments=likes');
  });

  it('should drop a set made during a navigation that lands on another pathname', async () => {
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();
    const navigation = startNavigation();

    const queued = set({ actors: 'guest' });
    openAt('/shows/silo');
    navigation.land();
    await queued;

    expect(goto).not.toHaveBeenCalled();
  });

  it('should merge a burst of sets behind a replace into one replace', async () => {
    const held = holdFirstNavigation();
    const { set, first } = await startFirstSet();
    const burst = Promise.all([
      set({ actors: 'regular' }),
      set({ comments: 'likes' }),
      set({ actors: 'guest' }),
      set({ comments: 'recent' }),
    ]);
    await waitNegativeClaim();
    expect(goto).toHaveBeenCalledOnce();
    held.resolve();
    await Promise.all([first, burst]);

    expect(goto).toHaveBeenCalledTimes(2);
    expect(lastReplace()).toBe(
      '/movies/heretic-2024?actors=guest&comments=recent',
    );
  });

  it('should keep a queued key that a later set leaves undefined', async () => {
    const held = holdFirstNavigation();
    const { set, first } = await startFirstSet();
    const burst = Promise.all([
      set({ comments: 'likes' }),
      set({ actors: 'regular', comments: undefined }),
    ]);
    held.resolve();
    await Promise.all([first, burst]);

    expect(goto).toHaveBeenCalledTimes(2);
    expect(lastReplace()).toBe('/movies/heretic-2024?comments=likes');
  });

  it("should omit each queued key set to its own hook's fallback", async () => {
    const held = holdFirstNavigation();
    openAt('/shows/silo?seasons=rating,desc');
    const { cast, seasons } = await renderStore(() => ({
      cast: useViewParam(SPEC),
      seasons: useViewParam({
        seasons: {
          values: ['rating,desc', 'number,asc'],
          fallback: 'number,asc',
        },
      }),
    }));

    const first = cast.set({ comments: 'likes' });
    await vi.waitFor(() => expect(goto).toHaveBeenCalledOnce());
    const burst = Promise.all([
      seasons.set({ seasons: 'number,asc' }),
      cast.set({ actors: 'guest' }),
    ]);
    held.resolve();
    await Promise.all([first, burst]);

    expect(goto).toHaveBeenCalledTimes(2);
    expect(lastReplace()).toBe('/shows/silo?comments=likes&actors=guest');
  });

  it('should hand an updater the values the sets before it leave', async () => {
    const held = holdFirstNavigation();
    const { set, first } = await startFirstSet();
    const burst = Promise.all([
      set({ comments: 'likes' }),
      set(({ actors, comments }) => ({
        actors: actors === 'guest' ? 'regular' : 'guest',
        comments: comments === 'likes' ? 'recent' : 'likes',
      })),
    ]);
    held.resolve();
    await Promise.all([first, burst]);

    expect(goto).toHaveBeenCalledTimes(2);
    expect(lastReplace()).toBe('/movies/heretic-2024?comments=recent');
  });

  it('should hand an updater the values the URL held at the call', async () => {
    openAt('/movies/heretic-2024?actors=guest');
    const { set } = await renderViewParam();
    const navigation = startNavigation();

    const queued = set((values, made) =>
      values.actors === made.actors ? {} : { comments: made.actors }
    );
    openAt('/movies/heretic-2024?comments=likes');
    navigation.land();
    await queued;

    expect(lastReplace()).toBe('/movies/heretic-2024?comments=guest');
  });

  it('should not replace a URL that a set leaves unchanged', async () => {
    openAt('/movies/heretic-2024?actors=guest');
    const { set } = await renderViewParam();

    await set({ actors: 'guest', comments: null });

    expect(goto).not.toHaveBeenCalled();
  });

  it('should not replace a URL written in another form that a set leaves unchanged', async () => {
    openAt('/shows/silo?seasons=rating%2Cdesc&q=a%20b&flag');
    const { set } = await renderStore(() =>
      useViewParam({
        seasons: { values: ['rating,desc'], fallback: null },
        actors: { values: ['guest'], fallback: 'regular' },
      })
    );

    await set({ seasons: 'rating,desc', actors: 'regular' });

    expect(goto).not.toHaveBeenCalled();
  });

  describe("the history entry's state", () => {
    const STATE: App.PageState = { stepReveal: { step: 3 } };

    async function renderKeeping() {
      landNavigations();
      openAt('/movies/heretic-2024');
      const stores = await renderStore(() => ({
        plain: useViewParam(SPEC),
        keeping: useViewParam(SPEC, { keepsState: true }),
      }));
      pageState.current = STATE;
      return stores;
    }

    it('should drop with a set', async () => {
      const { plain } = await renderKeeping();

      await plain.set({ actors: 'guest' });

      expect(page.state).toEqual({});
    });

    it('should stay with a set that keeps it', async () => {
      const { keeping } = await renderKeeping();

      await keeping.set({ actors: 'guest' });

      expect(lastReplace()).toBe('/movies/heretic-2024?actors=guest');
      expect(page.state).toEqual(STATE);
    });

    it.each<
      {
        first: 'plain' | 'keeping';
        second: 'plain' | 'keeping';
        outcome: 'stay' | 'drop';
        state: App.PageState;
      }
    >([
      { first: 'keeping', second: 'keeping', outcome: 'stay', state: STATE },
      { first: 'keeping', second: 'plain', outcome: 'drop', state: {} },
      { first: 'plain', second: 'keeping', outcome: 'drop', state: {} },
    ])(
      'should $outcome with a $first set and a $second one merged into one replace',
      async ({ first, second, state }) => {
        const stores = await renderKeeping();

        await Promise.all([
          stores[first].set({ actors: 'guest' }),
          stores[second].set({ comments: 'likes' }),
        ]);

        expect(goto).toHaveBeenCalledOnce();
        expect(page.state).toEqual(state);
      },
    );
  });

  it('should resolve when the replace fails', async () => {
    vi.mocked(goto).mockRejectedValueOnce(new Error('navigation cancelled'));
    openAt('/movies/heretic-2024');
    const { set } = await renderViewParam();

    await expect(set({ actors: 'guest' })).resolves.toBeUndefined();
  });
});
