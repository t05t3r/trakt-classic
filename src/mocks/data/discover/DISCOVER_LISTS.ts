import type { DiscoverPagedView } from '$lib/features/discover/stores/useDiscoverList.ts';
import type { DiscoverCardInput } from '$lib/features/discover/toDiscoverCard.ts';
import { MoviesAnticipatedMappedMock } from '$mocks/data/movies/mapped/MoviesAnticipatedMappedMock.ts';
import { MoviesFavoritedMappedMock } from '$mocks/data/movies/mapped/MoviesFavoritedMappedMock.ts';
import { MoviesPopularMappedMock } from '$mocks/data/movies/mapped/MoviesPopularMappedMock.ts';
import { MoviesTrendingMappedMock } from '$mocks/data/movies/mapped/MoviesTrendingMappedMock.ts';
import { MoviesWatchedMappedMock } from '$mocks/data/movies/mapped/MoviesWatchedMappedMock.ts';
import { ShowsAnticipatedMappedMock } from '$mocks/data/shows/mapped/ShowsAnticipatedMappedMock.ts';
import { ShowsFavoritedMappedMock } from '$mocks/data/shows/mapped/ShowsFavoritedMappedMock.ts';
import { ShowsPopularMappedMock } from '$mocks/data/shows/mapped/ShowsPopularMappedMock.ts';
import { ShowsTrendingMappedMock } from '$mocks/data/shows/mapped/ShowsTrendingMappedMock.ts';
import { ShowsWatchedMappedMock } from '$mocks/data/shows/mapped/ShowsWatchedMappedMock.ts';

type DiscoverList = {
  view: DiscoverPagedView;
  path: string;
  inputs: ReadonlyArray<DiscoverCardInput>;
};

// Each row's inputs carry its view's kind, so a card built from one matches the list's.
export const DISCOVER_LISTS: ReadonlyArray<DiscoverList> = [
  {
    view: { type: 'movie', kind: 'trending' },
    path: '/movies/trending',
    inputs: MoviesTrendingMappedMock.map((entry) => ({
      kind: 'trending',
      entry,
    })),
  },
  {
    view: { type: 'show', kind: 'trending' },
    path: '/shows/trending',
    inputs: ShowsTrendingMappedMock.map((entry) => ({
      kind: 'trending',
      entry,
    })),
  },
  {
    view: { type: 'movie', kind: 'popular' },
    path: '/movies/popular',
    inputs: MoviesPopularMappedMock.map((entry) => ({
      kind: 'popular',
      entry,
    })),
  },
  {
    view: { type: 'show', kind: 'popular' },
    path: '/shows/popular',
    inputs: ShowsPopularMappedMock.map((entry) => ({ kind: 'popular', entry })),
  },
  {
    view: { type: 'movie', kind: 'anticipated' },
    path: '/movies/anticipated',
    inputs: MoviesAnticipatedMappedMock.map((entry) => ({
      kind: 'anticipated',
      entry,
    })),
  },
  {
    view: { type: 'show', kind: 'anticipated' },
    path: '/shows/anticipated',
    inputs: ShowsAnticipatedMappedMock.map((entry) => ({
      kind: 'anticipated',
      entry,
    })),
  },
  {
    view: { type: 'movie', kind: 'watched', period: 'monthly' },
    path: '/movies/watched/monthly',
    inputs: MoviesWatchedMappedMock.map((entry) => ({
      kind: 'watched',
      entry,
    })),
  },
  {
    view: { type: 'show', kind: 'watched', period: 'all' },
    path: '/shows/watched/all',
    inputs: ShowsWatchedMappedMock.map((entry) => ({ kind: 'watched', entry })),
  },
  {
    view: { type: 'movie', kind: 'favorited', period: 'daily' },
    path: '/movies/favorited/daily',
    inputs: MoviesFavoritedMappedMock.map((entry) => ({
      kind: 'favorited',
      entry,
    })),
  },
  {
    view: { type: 'show', kind: 'favorited', period: 'weekly' },
    path: '/shows/favorited/weekly',
    inputs: ShowsFavoritedMappedMock.map((entry) => ({
      kind: 'favorited',
      entry,
    })),
  },
];
