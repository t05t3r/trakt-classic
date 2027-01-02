import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { DAVID_KEIGHLEY } from '#mocks/data/people/DAVID_KEIGHLEY.ts';
import { MATT_DAMON } from '#mocks/data/people/MATT_DAMON.ts';
import { MATT_DAMON_KNOWN_FOR_URL } from '#mocks/data/people/MATT_DAMON_KNOWN_FOR_URL.ts';
import { MATT_DAMON_MOVIE_CREDITS_URL } from '#mocks/data/people/MATT_DAMON_MOVIE_CREDITS_URL.ts';
import { MATT_DAMON_SHOW_CREDITS_URL } from '#mocks/data/people/MATT_DAMON_SHOW_CREDITS_URL.ts';
import { THE_ODYSSEY_RESPONSE } from '#mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { server } from '#mocks/server.ts';
import { serveMoviePlays } from '#test/beds/media-actions/serveMoviePlays.ts';
import { kindsOf } from '#test/beds/query/kindsOf.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { useWaitForQueriesIdle } from '#test/beds/query/useWaitForQueriesIdle.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { readsAfterParamsChange } from '#test/beds/store/readsAfterParamsChange.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { http } from 'msw';
import { filter, firstValueFrom, type Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { usePersonCredits } from './usePersonCredits.ts';

type PersonStore = ReturnType<typeof usePersonCredits>;

const MICKEY_SHILOWICH = { slug: 'mickey-shilowich', department: 'acting' };
const JANE_DOE = { slug: 'jane-doe', department: 'acting' };

const ODYSSEY_ID = THE_ODYSSEY_RESPONSE.ids.trakt;

const renderCredits = (person = MATT_DAMON) =>
  renderStore(() => ({
    ...usePersonCredits(valueObservable(person)),
    waitForQueriesIdle: useWaitForQueriesIdle(),
  }));

const readyFigure = ({ watched }: PersonStore) =>
  firstValueFrom(watched.pipe(filter((figure) => figure?.kind === 'ready')));

async function figuresOf({ periods }: PersonStore) {
  const known = await readKnown(periods);

  return known.map((
    { start, count, watched, hint },
  ) => [start, count, watched, hint]);
}

describe('store: usePersonCredits', () => {
  it("should read the person's Departments from both credits reads, their own first", async () => {
    const { credits } = await renderCredits({
      ...MATT_DAMON,
      department: 'production',
    });
    const { data } = await nextOf(credits, 'ready');

    expect(data.own?.value).toBe('production');
    expect(data.departments.map(({ value, credits: { length } }) => [
      value,
      length,
    ])).toEqual([
      ['production', 2],
      ['acting', 6],
      ['created-by', 1],
      ['writing', 1],
      ['crew', 1],
    ]);
  });

  it('should count the periods and the watched titles of the own Department', async () => {
    serveMoviePlays([ODYSSEY_ID]);
    const store = await renderCredits();

    expect(await readyFigure(store)).toEqual({
      kind: 'ready',
      total: 6,
      watched: 1,
    });
    await nextOf(store.knownFor, 'ready');
    expect(await figuresOf(store)).toEqual([
      [2025, 2, 1, 'Odysseus'],
      [2020, 1, 0, undefined],
    ]);
  });

  it('should read the known-for titles with their role, the most voted first', async () => {
    const { knownFor } = await renderCredits();
    const { data } = await nextOf(knownFor, 'ready');

    expect(data.map(({ media, role }) => [media.title, role])).toEqual([
      ['The Odyssey', 'Odysseus'],
      ['Gone Baby Gone', undefined],
      ['Promised Land', 'Steve Butler'],
      ['Push, Nevada', 'Creator, Executive Producer'],
    ]);
  });

  it('should read a person with one credit as one Department, one period and a total of one', async () => {
    const store = await renderCredits(MICKEY_SHILOWICH);
    const { data } = await nextOf(store.credits, 'ready');
    const figure = await readyFigure(store);
    await nextOf(store.knownFor, 'empty');

    expect(
      data.departments.map(({ value, credits }) => [
        value,
        credits.map(({ key }) => key),
      ]),
    ).toEqual([['acting', [`movie-${ODYSSEY_ID}`]]]);
    expect(await figuresOf(store)).toEqual([[2025, 1, 0, undefined]]);
    expect(figure).toEqual({ kind: 'ready', total: 1, watched: 0 });
  });

  it('should read a person with no credits as empty, with no periods and no figure', async () => {
    const store = await renderCredits(JANE_DOE);
    await nextOf(store.credits, 'empty');
    await store.waitForQueriesIdle();

    expect(await firstValueFrom(store.credits)).toEqual({ kind: 'empty' });
    expect(await firstValueFrom(store.knownFor)).toEqual({ kind: 'empty' });
    expect(await firstValueFrom(store.periods)).toBeUndefined();
    expect(await firstValueFrom(store.watched)).toBeUndefined();
  });
});

describe.each([
  { read: 'movie', url: MATT_DAMON_MOVIE_CREDITS_URL },
  { read: 'show', url: MATT_DAMON_SHOW_CREDITS_URL },
])('usePersonCredits: the $read credits', ({ url }) => {
  it('should hold everything loading while they load', async () => {
    const held = holdRequest({ method: 'get', url });
    const store = await renderCredits();
    const kinds = kindsOf(store.credits);
    await held.requested;

    expect(await firstValueFrom(store.knownFor)).toEqual(LOADING_STATUS);
    expect(await firstValueFrom(store.periods)).toBeUndefined();
    expect(await firstValueFrom(store.watched)).toEqual({ kind: 'loading' });

    held.release();
    await nextOf(store.credits, 'ready');
    expect(kinds).toEqual(['loading', 'ready']);
  });

  it('should take the periods, the figure and the known-for titles away once they fail, until a retry lands', async () => {
    failOnce(url);
    const store = await renderCredits();
    const failed = await nextOf(store.credits, 'error');
    await store.waitForQueriesIdle();

    expect(await firstValueFrom(store.knownFor)).toEqual({ kind: 'empty' });
    expect(await firstValueFrom(store.periods)).toBeUndefined();
    expect(await firstValueFrom(store.watched)).toBeUndefined();

    failed.retry();
    await nextOf(store.credits, 'ready');

    expect((await nextOf(store.knownFor, 'ready')).data).toHaveLength(4);
    expect(await figuresOf(store)).toHaveLength(2);
    expect(await readyFigure(store)).toMatchObject({ total: 6 });
  });
});

describe('usePersonCredits: the known-for titles', () => {
  it('should leave the credits and their periods ready while the titles load, with no hint', async () => {
    const held = holdRequest({ method: 'get', url: MATT_DAMON_KNOWN_FOR_URL });
    const store = await renderCredits();
    const kinds = kindsOf(store.knownFor);
    await nextOf(store.credits, 'ready');
    await held.requested;

    expect(kinds).toEqual(['loading']);
    expect((await figuresOf(store)).map((figures) => figures.at(-1))).toEqual([
      undefined,
      undefined,
    ]);
  });

  it('should fail alone, and bring the hints back with a retry', async () => {
    failOnce(MATT_DAMON_KNOWN_FOR_URL);
    const store = await renderCredits();
    const failed = await nextOf(store.knownFor, 'error');
    await nextOf(store.credits, 'ready');

    expect((await figuresOf(store)).map((figures) => figures.at(-1))).toEqual([
      undefined,
      undefined,
    ]);

    failed.retry();
    await nextOf(store.knownFor, 'ready');

    expect((await figuresOf(store)).map((figures) => figures.at(-1))).toEqual([
      'Odysseus',
      undefined,
    ]);
  });
});

describe('usePersonCredits: the watch history', () => {
  it('should give the total alone, and periods with no watched part, while it loads', async () => {
    const held = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
    const store = await renderCredits();
    const figures = collectStates(store.watched);
    await nextOf(store.credits, 'ready');
    await held.requested;

    expect(figures.at(-1)).toEqual({ kind: 'loading', total: 6 });
    expect((await figuresOf(store)).map(([start, , watched]) => [
      start,
      watched,
    ])).toEqual([[2025, undefined], [2020, undefined]]);
  });

  it('should take the figure away, and leave the periods, once it fails', async () => {
    server.use(http.get(WATCHED_MOVIES_URL, () => notFound()));
    const store = await renderCredits();
    await nextOf(store.credits, 'ready');
    await firstValueFrom(
      store.watched.pipe(filter((figure) => figure === undefined)),
    );

    expect((await figuresOf(store)).map(([start, , watched]) => [
      start,
      watched,
    ])).toEqual([[2025, undefined], [2020, undefined]]);
  });
});

describe('usePersonCredits: from one person to another', () => {
  const readsOf = <T>(pick: (store: PersonStore) => Observable<T>) => {
    const loaded = async (store: PersonStore) => {
      await nextOf(store.knownFor, 'ready');
      await readyFigure(store);
    };

    return readsAfterParamsChange({
      from: MATT_DAMON,
      to: DAVID_KEIGHLEY,
      store: usePersonCredits,
      pick,
      loadedFrom: loaded,
      loadedTo: loaded,
    });
  };
  // Drops a repeat of the read before it alone, so a flicker back stays.
  const changesOf = (values: ReadonlyArray<unknown>) =>
    values.map((value) => JSON.stringify(value)).filter((value, index, all) =>
      index === 0 || value !== all.at(index - 1)
    );

  it("should read the credits as loading, then as the new person's", async () => {
    const reads = await readsOf(({ credits }) => credits);

    expect(
      changesOf(
        reads.map((status) =>
          status.kind === 'ready'
            ? status.data.departments.map(({ value }) => value)
            : status.kind
        ),
      ),
    ).toEqual(changesOf(['loading', ['production', 'camera', 'crew']]));
  });

  it("should show none of the first person's titles, periods or figures", async () => {
    const titles = await readsOf(({ knownFor }) => knownFor);
    expect(
      changesOf(
        titles.map((status) =>
          status.kind === 'ready'
            ? status.data.map(({ media }) => media.title)
            : status.kind
        ),
      ),
    ).toEqual(
      changesOf(['loading', ['The Odyssey', 'The Living Sea', 'Titanica']]),
    );
  });

  it("should give no period until the new person's", async () => {
    const reads = await readsOf(({ periods }) => periods);

    expect(
      changesOf(
        reads.map((periods) =>
          periods?.map(({ start, count }) => [start, count]) ?? 'none'
        ),
      ),
    ).toEqual(changesOf(['none', [[1995, 1], [1990, 1]]]));
  });

  it("should give no total until the new person's", async () => {
    const reads = await readsOf(({ watched }) => watched);

    expect(changesOf(reads.map((figure) => figure?.total ?? 'none')))
      .toEqual(changesOf(['none', 2]));
  });
});
