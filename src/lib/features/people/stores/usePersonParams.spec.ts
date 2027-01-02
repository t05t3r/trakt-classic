import { withEyeStates } from '#test/beds/filters/withEyeStates.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { createStateWriter } from '#test/beds/svelte/createStateWriter.svelte.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { firstValueFrom } from 'rxjs';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { type PersonParams, usePersonParams } from './usePersonParams.ts';

const PERSON_PATH = '/people/matt-damon';
const OTHER_PATH = '/people/david-keighley';

const DEPARTMENTS = [
  { value: 'acting' },
  { value: 'writing' },
  { value: 'production' },
];
const PERIODS = [{ start: 2025 }, { start: 2020 }];

const renderParams = (
  { departments = DEPARTMENTS, periods = PERIODS } = {},
) =>
  renderStore(() =>
    usePersonParams({
      departments: () => departments,
      periods: () => periods,
    })
  );

describe('store: usePersonParams', () => {
  it.each([
    { search: '', origin: undefined },
    { search: '?movie=1117351', origin: 'movie-1117351' },
    { search: '?show=2935', origin: 'show-2935' },
    { search: '?show=2935&movie=1117351', origin: 'movie-1117351' },
    { search: '?movie=the-odyssey-2026', origin: undefined },
    { search: '?movie=0', origin: undefined },
    { search: '?show=2.5', origin: undefined },
  ])(
    'should read $search as coming from the title $origin',
    async ({ search, origin }) => {
      openAt(`${PERSON_PATH}${search}`);
      const params = await renderParams();

      expect(await firstValueFrom(params.origin)).toBe(origin);
    },
  );

  it.each([
    { search: '', shown: 'acting', isDefault: true },
    { search: '?department=acting', shown: 'acting', isDefault: true },
    { search: '?department=writing', shown: 'writing', isDefault: false },
    { search: '?department=lighting', shown: 'acting', isDefault: true },
  ])(
    'should read $search as the Department $shown',
    async ({ search, ...pick }) => {
      openAt(`${PERSON_PATH}${search}`);
      const { department } = await renderParams();

      expect(await firstValueFrom(department.pick)).toEqual(pick);
    },
  );

  it.each([
    { search: '', shown: '', isDefault: true },
    { search: '?period=2020', shown: '2020', isDefault: false },
    { search: '?period=2022', shown: '', isDefault: true },
    { search: '?period=1990', shown: '', isDefault: true },
    { search: '?period=old', shown: '', isDefault: true },
  ])('should read $search as the period "$shown"', async ({
    search,
    ...pick
  }) => {
    openAt(`${PERSON_PATH}${search}`);
    const { period } = await renderParams();

    expect(await firstValueFrom(period.pick)).toEqual(pick);
  });

  it.each([
    { search: '', type: null },
    { search: '?display=movie', type: 'movie' },
    { search: '?display=show', type: 'show' },
    { search: '?display=season', type: null },
  ])('should read $search as the media type $type', async ({
    search,
    type,
  }) => {
    openAt(`${PERSON_PATH}${search}`);
    const { display } = await renderParams();

    expect(await firstValueFrom(display.type)).toBe(type);
  });

  it('should read the sort, the term and the eye from the rest', async () => {
    openAt(
      `${PERSON_PATH}?sort=episodes,asc&terms=odyssey&fade=watched&hide=self`,
    );
    const { sort, terms, eye } = await renderParams();

    expect(await firstValueFrom(sort.sort)).toEqual({
      by: 'episodes',
      how: 'asc',
    });
    expect(await firstValueFrom(terms.term)).toBe('odyssey');
    expect(await firstValueFrom(eye.states)).toEqual({
      watched: 'fade',
      self: 'hide',
    });
  });

  it('should pick no Department for a person with none', async () => {
    openAt(PERSON_PATH);
    const { department } = await renderParams({ departments: [] });

    expect(await firstValueFrom(department.pick)).toBeUndefined();
  });

  it('should hold the picks back until what they pick from is known', async () => {
    openAt(`${PERSON_PATH}?department=writing&period=2020`);
    const writer = createStateWriter();
    const { department, period } = await renderStore(() =>
      usePersonParams({
        departments: () => writer.writes > 0 ? DEPARTMENTS : undefined,
        periods: () => writer.writes > 0 ? PERIODS : undefined,
      })
    );
    const departments = collectDistinctStates(department.pick);
    const periods = collectDistinctStates(period.pick);

    flushSync(writer.write);

    expect(departments).toEqual([
      undefined,
      { shown: 'writing', isDefault: false },
    ]);
    expect(periods).toEqual([undefined, { shown: '2020', isDefault: false }]);
  });
});

describe('usePersonParams: a change', () => {
  const FULL =
    '?movie=1117351&department=writing&display=show&period=2020&terms=ocean';

  it.each<
    {
      name: string;
      change: (params: PersonParams) => Promise<void>;
      to: string;
    }
  >([
    {
      name: 'a Department',
      change: ({ department }) => department.select('production'),
      to: FULL.replace('writing', 'production'),
    },
    {
      name: 'the own Department',
      change: ({ department }) => department.select('acting'),
      to: FULL.replace('&department=writing', ''),
    },
    {
      name: 'a media type',
      change: ({ display }) => display.set('movie'),
      to: FULL.replace('display=show', 'display=movie'),
    },
    {
      name: 'every media type',
      change: ({ display }) => display.set(null),
      to: FULL.replace('&display=show', ''),
    },
    {
      name: 'a period',
      change: ({ period }) => period.select('2025'),
      to: FULL.replace('2020', '2025'),
    },
    {
      name: 'no period',
      change: ({ period }) => period.select(''),
      to: FULL.replace('&period=2020', ''),
    },
    {
      name: 'a sort',
      change: ({ sort }) => sort.select('votes'),
      to: `${FULL}&sort=votes,desc`,
    },
    {
      name: 'Released reversed',
      change: ({ sort }) => sort.reverse(),
      to: `${FULL}&sort=released,asc`,
    },
    {
      name: 'no term',
      change: ({ terms }) => terms.set(''),
      to: FULL.replace('&terms=ocean', ''),
    },
    {
      name: 'an eye state',
      change: ({ eye }) => eye.set(withEyeStates({ self: 'hide' })),
      to: `${FULL}&hide=self`,
    },
  ])(
    'should put $name in the URL in one replace that keeps the rest',
    async ({ change, to }) => {
      openAt(`${PERSON_PATH}${FULL}`);
      const params = await renderParams();

      await change(params);

      expectOneReplace();
      expect(decodeURIComponent(lastReplace())).toBe(`${PERSON_PATH}${to}`);
    },
  );

  it.each<{ name: string; change: (params: PersonParams) => Promise<void> }>([
    {
      name: 'Department',
      change: ({ department }) => department.select('writing'),
    },
    { name: 'media type', change: ({ display }) => display.set('show') },
    { name: 'period', change: ({ period }) => period.select('2020') },
    { name: 'sort', change: ({ sort }) => sort.select('votes') },
    { name: 'term', change: ({ terms }) => terms.set('ocean') },
    {
      name: 'eye state',
      change: ({ eye }) => eye.set(withEyeStates({ self: 'hide' })),
    },
  ])(
    'should not write a $name to the address of the person moved to meanwhile',
    async ({ change }) => {
      followNavigations(PERSON_PATH);
      const params = await renderParams();
      const { land } = startNavigation('link', OTHER_PATH);

      const written = change(params);
      await goto(resolve(OTHER_PATH));
      land();
      await written;

      expect(goto).toHaveBeenCalledExactlyOnceWith(OTHER_PATH);
      expect(window.location.search).toBe('');
    },
  );
});
