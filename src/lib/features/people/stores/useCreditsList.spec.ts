import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { DAVID_KEIGHLEY } from '$mocks/data/people/DAVID_KEIGHLEY.ts';
import { MATT_DAMON } from '$mocks/data/people/MATT_DAMON.ts';
import { MATT_DAMON_MOVIE_CREDITS_URL } from '$mocks/data/people/MATT_DAMON_MOVIE_CREDITS_URL.ts';
import { THE_ODYSSEY_RESPONSE } from '$mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import { DROPPED_URL } from '$mocks/data/users/DROPPED_URL.ts';
import { SILO_DROPPED } from '$mocks/data/users/SILO_DROPPED.ts';
import { RATED_MOVIES_URL } from '$mocks/data/users/RATED_MOVIES_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { withEyeStates } from '$test/beds/filters/withEyeStates.ts';
import { serveMoviePlays } from '$test/beds/media-actions/serveMoviePlays.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { siloUnderId } from '$test/beds/request/siloUnderId.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readyReadingOf } from '$test/beds/store/readyReadingOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { runeOf } from '$test/beds/svelte/runeOf.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { BehaviorSubject } from 'rxjs';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { type CreditsReading, useCreditsList } from './useCreditsList.ts';
import { usePersonCredits } from './usePersonCredits.ts';
import { usePersonParams } from './usePersonParams.ts';

const ODYSSEY = THE_ODYSSEY_RESPONSE.title;
const MAKING_OF = 'The Story of Our Time: The Making of Oppenheimer';
const ALL = [
  "Ocean's Fourteen",
  ODYSSEY,
  'Skip Intro',
  MAKING_OF,
  'Promised Land',
  '30 Rock',
];

const SKIP_INTRO_ID = 318054;

type Search = Parameters<typeof followNavigations>[1];

const titlesOf = ({ status }: CreditsReading) =>
  status.kind === 'ready'
    ? status.data.map(({ media }) => media.title)
    : status.kind;

// The three stores as the page wires them.
async function renderList(search: Search = '') {
  followNavigations('/people/matt-damon', search);
  const person = new BehaviorSubject(MATT_DAMON);
  const stores = await renderStore(() => {
    const { credits, periods } = usePersonCredits(person);
    const shown = runeOf(credits);
    const rows = runeOf(periods);
    const params = usePersonParams({
      departments: () =>
        shown.current?.kind === 'ready'
          ? shown.current.data.departments
          : undefined,
      periods: () => rows.current,
    });

    return {
      params,
      reading: useCreditsList({ credits, params }),
      waitForLateRequests: useWaitForLateRequests(),
      invalidate: useInvalidator().invalidate,
    };
  });

  return { ...stores, person, readings: collectStates(stores.reading) };
}

async function readList(search: Search) {
  const { readings, waitForLateRequests } = await renderList(search);
  await waitForLateRequests();

  return readings.at(-1);
}

describe('store: useCreditsList', () => {
  it.each<{ search: Search; titles: ReadonlyArray<string> }>([
    { search: '', titles: ALL },
    {
      search: '?department=production',
      titles: ['Promised Land', 'Push, Nevada'],
    },
    { search: '?display=show', titles: ['Skip Intro', '30 Rock'] },
    { search: '?period=2025', titles: [ODYSSEY, 'Skip Intro'] },
    { search: '?period=2005', titles: ALL },
    { search: '?terms=odyss', titles: [ODYSSEY] },
    {
      search: '?display=movie&period=2025',
      titles: [ODYSSEY],
    },
    { search: '?sort=released,asc', titles: ALL.toReversed() },
    {
      search: '?sort=episodes,desc',
      titles: [
        '30 Rock',
        'Skip Intro',
        "Ocean's Fourteen",
        ODYSSEY,
        MAKING_OF,
        'Promised Land',
      ],
    },
    {
      search: '?hide=self',
      titles: ALL.filter((title) => title !== 'Skip Intro'),
    },
  ])('should list the titles of "$search", sorted', async ({
    search,
    titles,
  }) => {
    const reading = await readList(search);

    expect(reading && titlesOf(reading)).toEqual(titles);
  });

  it.each<Search>([
    '?terms=nothing',
    '?display=show&period=2020',
    '?hide=released,unreleased',
  ])(
    'should read a list that %s leaves nothing of as empty, with no share',
    async (search) => {
      const reading = await readList(search);

      expect(reading?.status).toEqual({ kind: 'empty' });
      expect(reading?.share).toBeUndefined();
    },
  );

  it('should fade the rows a faded state matches, and give each its card', async () => {
    const { reading } = await renderList('?fade=self');
    const { status } = await readyReadingOf(reading);
    const rows = status.kind === 'ready' ? status.data : [];

    expect(rows.filter(({ isFaded }) => isFaded).map(({ card }) => card.href))
      .toEqual(['/shows/skip-intro-2026']);
    expect(rows).toHaveLength(6);
  });

  it('should date the dropped show alone', async () => {
    servePaged({
      url: DROPPED_URL,
      body: [{ ...SILO_DROPPED, show: siloUnderId(SKIP_INTRO_ID) }],
    });
    const { readings, waitForLateRequests } = await renderList();
    await waitForLateRequests();
    const status = readings.at(-1)?.status;
    const rows = status?.kind === 'ready' ? status.data : [];

    expect(rows).toHaveLength(6);
    expect(
      rows.filter(({ droppedAt }) => droppedAt)
        .map(({ media, droppedAt }) => [media.title, droppedAt]),
    ).toEqual([['Skip Intro', new Date('2023-06-01T12:00:00.000Z')]]);
  });

  it('should share out the rows left after every filter, the eye included', async () => {
    serveMoviePlays([THE_ODYSSEY_RESPONSE.ids.trakt]);
    const { readings, params, waitForLateRequests } = await renderList();
    await waitForLateRequests();
    const all = readings.at(-1)?.share;
    await params.display.set('movie');
    flushSync();
    const movies = readings.at(-1)?.share;
    await params.eye.set(withEyeStates({ watched: 'hide' }));
    flushSync();

    expect([all, movies, readings.at(-1)?.share]).toEqual([
      { watched: 1, total: 6 },
      { watched: 1, total: 4 },
      { watched: 0, total: 3 },
    ]);
  });
});

describe('useCreditsList: a change', () => {
  it('should send no request for a filter or a sort', async () => {
    const { params, waitForLateRequests } = await renderList();
    await waitForLateRequests();

    const requests = await captureRequests(async () => {
      await params.department.select('production');
      await params.display.set('movie');
      await params.period.select('2025');
      await params.sort.select('votes');
      await params.terms.set('land');
      await params.eye.set(withEyeStates({ self: 'hide' }));
      flushSync();
      await waitForLateRequests();
    });

    expect(requests).toEqual([]);
  });

  it('should keep every card, unsorted again, when a mark fades one', async () => {
    serveMoviePlays([]);
    const { reading, readings, invalidate, waitForLateRequests } =
      await renderList('?fade=watched');
    const before = await readyReadingOf(reading);
    const count = readings.length;

    serveMoviePlays([THE_ODYSSEY_RESPONSE.ids.trakt]);
    await invalidate(InvalidateAction.MarkAsWatched('movie'));
    await waitForLateRequests();
    const after = readings.at(-1);
    const rowsOf = (each: CreditsReading | undefined) =>
      each?.status.kind === 'ready' ? each.status.data : [];

    expect(rowsOf(before).filter(({ isFaded }) => isFaded)).toEqual([]);
    expect(
      rowsOf(after).filter(({ isFaded }) => isFaded).map(({ key }) => key),
    ).toEqual(['movie-1117351']);
    rowsOf(after).forEach(({ card }, index) => {
      expect(card).toBe(rowsOf(before).at(index)?.card);
    });
    expect(readings.slice(count).map(({ status }) => status.kind))
      .not.toContain('loading');
  });
});

describe('useCreditsList: a read that waits or fails', () => {
  it('should wait for the credits, with no share', async () => {
    const held = holdRequest({
      method: 'get',
      url: MATT_DAMON_MOVIE_CREDITS_URL,
    });
    const { reading, readings } = await renderList();
    await held.requested;

    expect(readings.at(-1)).toMatchObject({ status: { kind: 'loading' } });
    expect(readings.at(-1)?.share).toBeUndefined();

    held.release();
    expect(titlesOf(await readyReadingOf(reading))).toEqual(ALL);
  });

  it('should hand on the failed credits, and list them once a retry lands', async () => {
    failOnce(MATT_DAMON_MOVIE_CREDITS_URL);
    const { reading } = await renderList();
    const failed = await nextOf(statusOf(reading), 'error');

    failed.retry();

    expect(titlesOf(await readyReadingOf(reading))).toEqual(ALL);
  });

  it('should list the rows without a share while the history loads, or once it failed', async () => {
    const held = holdRequest({
      method: 'get',
      url: WATCHED_MOVIES_URL,
      answer: notFound,
    });
    const { reading, readings, waitForLateRequests } = await renderList();
    const loading = await readyReadingOf(reading);

    held.release();
    await waitForLateRequests();

    expect(loading.share).toBeUndefined();
    expect(readings.at(-1)?.share).toBeUndefined();
    expect(readings.at(-1)?.status.kind).toBe('ready');
  });

  it('should wait for a store the eye needs, and hand on its failure until a retry lands', async () => {
    const { reading, params, readings, waitForLateRequests } =
      await renderList();
    await waitForLateRequests();
    failOnce(RATED_MOVIES_URL);
    await params.eye.set(withEyeStates({ rated: 'hide' }));
    flushSync();
    const waiting = readings.at(-1);
    const failed = await nextOf(statusOf(reading), 'error');
    const failedShare = readings.at(-1)?.share;

    failed.retry();
    const ready = await readyReadingOf(reading);

    expect(waiting).toMatchObject({ status: { kind: 'loading' } });
    expect([waiting?.share, failedShare]).toEqual([undefined, undefined]);
    expect(ready.share).toMatchObject({ total: 6 });
  });
});

describe('useCreditsList: from one person to another', () => {
  it("should list none of the first person's titles once the page moves", async () => {
    const { person, readings, reading, waitForLateRequests } =
      await renderList();
    await readyReadingOf(reading);
    await waitForLateRequests();
    const count = readings.length;

    await goto(resolve('/people/david-keighley?department=camera'));
    person.next(DAVID_KEIGHLEY);
    await waitForLateRequests();

    const shown = readings.slice(count).map(titlesOf);
    expect(shown.at(0)).toBe('loading');
    expect(shown.at(-1)).toEqual([ODYSSEY]);
    expect(shown.flat()).not.toContain('Skip Intro');
  });
});
