import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { describe, expect, it } from 'vitest';
import { HIDE_COMPLETED } from './HIDE_COMPLETED.ts';
import { toEyeStates, toWatchedSearch } from './toWatchedSearch.ts';

type Search = Readonly<Record<string, string | null>>;

describe('util: toWatchedSearch', () => {
  describe.each<{ states: EyeStates; search: Search }>([
    { states: {}, search: { fade: null, hide: null } },
    { states: { watched: 'fade' }, search: { fade: 'watched', hide: null } },
    { states: { watched: 'hide' }, search: { fade: null, hide: 'watched' } },
    {
      states: { watched: 'fade', rated: 'hide' },
      search: { fade: 'watched', hide: 'rated' },
    },
    {
      states: { released: 'hide', watched: 'hide', dropped: 'fade' },
      search: { fade: 'dropped', hide: 'watched,released' },
    },
    {
      states: {
        self: 'fade',
        noreleasedate: 'fade',
        unreleased: 'fade',
        released: 'fade',
        unrated: 'fade',
        rated: 'fade',
        unwatchlisted: 'fade',
        watchlisted: 'fade',
        dropped: 'fade',
        unwatched: 'fade',
        watching: 'fade',
        watched: 'fade',
      },
      search: {
        fade:
          'watched,watching,unwatched,dropped,watchlisted,unwatchlisted,rated,unrated,released,unreleased,noreleasedate,self',
        hide: null,
      },
    },
  ])('for $states', ({ states, search }) => {
    it(`should write ${JSON.stringify(search)}`, () => {
      expect(toWatchedSearch(states)).toEqual(search);
    });

    it(`should read them back from ${JSON.stringify(search)}`, () => {
      expect(toEyeStates(search)).toEqual(states);
    });
  });

  describe.each<{ states: EyeStates; search: Search }>([
    { states: {}, search: { fade: null, hide: null, hide_completed: null } },
    {
      states: { watched: 'fade' },
      search: { fade: 'watched', hide: null, hide_completed: null },
    },
    {
      states: { watched: 'hide' },
      search: { fade: null, hide: null, hide_completed: 'true' },
    },
    {
      states: { watched: 'hide', rated: 'fade', dropped: 'hide' },
      search: { fade: 'rated', hide: 'dropped', hide_completed: 'true' },
    },
  ])('for $states under a hide param of its own', ({ states, search }) => {
    it(`should write ${JSON.stringify(search)}`, () => {
      expect(toWatchedSearch(states, HIDE_COMPLETED)).toEqual(search);
    });

    it(`should read them back from ${JSON.stringify(search)}`, () => {
      expect(toEyeStates(search, HIDE_COMPLETED)).toEqual(states);
    });
  });

  it.each<{ name: string; search: Search; states: EyeStates }>([
    {
      name: 'ignore an unknown value',
      search: { fade: 'collected,rated', hide: 'all,,dropped' },
      states: { rated: 'fade', dropped: 'hide' },
    },
    {
      name: 'read a state in both lists as hidden',
      search: { fade: 'watched,rated', hide: 'rated,watched' },
      states: { watched: 'hide', rated: 'hide' },
    },
    { name: 'read no param as no state', search: {}, states: {} },
  ])('should $name', ({ search, states }) => {
    expect(toEyeStates(search)).toEqual(states);
  });

  it.each<{ name: string; search: Search; states: EyeStates }>([
    {
      name: 'ignore Watched in the shared hide param',
      search: { hide: 'watched,dropped' },
      states: { dropped: 'hide' },
    },
    {
      name: 'ignore another value of its own param',
      search: { hide_completed: 'watched' },
      states: {},
    },
    {
      name: 'read Watched as hidden over a fade',
      search: { fade: 'watched', hide_completed: 'true' },
      states: { watched: 'hide' },
    },
  ])('should $name under a hide param of its own', ({ search, states }) => {
    expect(toEyeStates(search, HIDE_COMPLETED)).toEqual(states);
  });
});
