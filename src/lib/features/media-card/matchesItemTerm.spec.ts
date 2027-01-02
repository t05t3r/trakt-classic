import type { ListItem } from '#lib/requests/models/ListItem.ts';
import { EpisodeSiloMappedMock } from '#mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { SeasonSiloMappedMock } from '#mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { itemOfType } from '#test/beds/dashboard/itemOfType.ts';
import { describe, expect, it } from 'vitest';
import { matchesItemTerm } from './matchesItemTerm.ts';
import type { MediaCardInput } from './toMediaCard.ts';

type Match = {
  item: MediaCardInput;
  term: string;
  matches: boolean;
};

const MOVIE: MediaCardInput = {
  type: 'movie',
  movie: { ...MovieHereticMappedMock, title: 'Amélie' },
};
const SHOW: MediaCardInput = { type: 'show', show: ShowSiloMappedMock };
const EPISODE: MediaCardInput = {
  type: 'episode',
  show: ShowSiloMappedMock,
  episode: { ...EpisodeSiloMappedMock, title: 'Freedom Day' },
};
const seasonOfSilo = (
  number: number,
  title: string | null = null,
): MediaCardInput => ({
  type: 'season',
  show: ShowSiloMappedMock,
  season: { ...SeasonSiloMappedMock, number, title },
});

describe('util: matchesItemTerm', () => {
  it.each<Match>([
    { item: MOVIE, term: 'amelie', matches: true },
    { item: MOVIE, term: 'silo', matches: false },
    { item: SHOW, term: 'SILO', matches: true },
    { item: SHOW, term: 'season', matches: false },
    { item: EPISODE, term: 'silo', matches: true },
    { item: EPISODE, term: 'freedom', matches: true },
    { item: EPISODE, term: 'season 1', matches: false },
    { item: MOVIE, term: '', matches: true },
  ])(
    'should read "$term" in the $item.type as $matches',
    ({ item, term, matches }) => {
      expect(matchesItemTerm(item, term)).toBe(matches);
    },
  );

  it.each([
    { number: 2, title: null, term: 'silo', matches: true },
    { number: 2, title: null, term: 'season 2', matches: true },
    { number: 2, title: null, term: 'season 1', matches: false },
    { number: 0, title: null, term: 'specials', matches: true },
    { number: 2, title: 'The Descent', term: 'descent', matches: true },
    { number: 2, title: 'The Descent', term: 'season 2', matches: true },
  ])(
    'should read "$term" in season $number titled $title as $matches',
    ({ number, title, term, matches }) => {
      expect(matchesItemTerm(seasonOfSilo(number, title), term)).toBe(matches);
    },
  );

  it("should match a list item by its entry's titles", () => {
    const season: ListItem = itemOfType('season');

    expect(matchesItemTerm(season, 'season 3')).toBe(true);
    expect(matchesItemTerm(season, 'heretic')).toBe(false);
  });
});
