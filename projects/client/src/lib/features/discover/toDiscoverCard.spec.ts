import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MoviesBoxOfficeMappedMock } from '$mocks/data/movies/mapped/MoviesBoxOfficeMappedMock.ts';
import { MoviesAnticipatedMappedMock } from '$mocks/data/movies/mapped/MoviesAnticipatedMappedMock.ts';
import { MoviesFavoritedMappedMock } from '$mocks/data/movies/mapped/MoviesFavoritedMappedMock.ts';
import { MoviesPopularMappedMock } from '$mocks/data/movies/mapped/MoviesPopularMappedMock.ts';
import { MoviesTrendingMappedMock } from '$mocks/data/movies/mapped/MoviesTrendingMappedMock.ts';
import { MoviesWatchedMappedMock } from '$mocks/data/movies/mapped/MoviesWatchedMappedMock.ts';
import { ShowsAnticipatedMappedMock } from '$mocks/data/shows/mapped/ShowsAnticipatedMappedMock.ts';
import { ShowsFavoritedMappedMock } from '$mocks/data/shows/mapped/ShowsFavoritedMappedMock.ts';
import { ShowsTrendingMappedMock } from '$mocks/data/shows/mapped/ShowsTrendingMappedMock.ts';
import { ShowsWatchedMappedMock } from '$mocks/data/shows/mapped/ShowsWatchedMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toDiscoverCard } from './toDiscoverCard.ts';

const TRENDING_HERETIC = assertDefined(MoviesTrendingMappedMock.at(0));
const TRENDING_SILO = assertDefined(ShowsTrendingMappedMock.at(0));
const ANTICIPATED_HERETIC = assertDefined(MoviesAnticipatedMappedMock.at(0));
const ANTICIPATED_SILO = assertDefined(ShowsAnticipatedMappedMock.at(0));

describe('toDiscoverCard', () => {
  it('should give a movie its title and year, its page and its fanart', () => {
    const card = toDiscoverCard({ kind: 'trending', entry: TRENDING_HERETIC });

    expect(card.media).toEqual({ type: 'movie', title: 'Heretic', year: 2024 });
    expect(card.href).toBe('/movies/heretic-2024');
    expect(card.target).toEqual(expect.objectContaining({
      type: 'movie',
      title: 'Heretic',
    }));
    expect(card.fanart).toEqual({
      src: '/img/movies/000/916/302/fanarts/thumb/626327d7b4.jpg.webp',
      alt: '"Heretic" fanart',
    });
  });

  it('should give a show its title and year, its page and its fanart', () => {
    const card = toDiscoverCard({ kind: 'trending', entry: TRENDING_SILO });

    expect(card.media).toEqual({ type: 'show', title: 'Silo', year: 2023 });
    expect(card.href).toBe('/shows/silo');
    expect(card.target).toEqual(expect.objectContaining({
      type: 'show',
      title: 'Silo',
      slug: 'silo',
    }));
    expect(card.fanart).toEqual({
      src: '/img/shows/000/180/770/fanarts/thumb/80d39f8578.jpg.webp',
      alt: '"Silo" fanart',
    });
  });

  it.each([
    { type: 'movie', entry: TRENDING_HERETIC, count: 127434 },
    { type: 'show', entry: TRENDING_SILO, count: 127434 },
  ])(
    'should caption a trending $type with its watchers',
    ({ entry, count }) => {
      expect(toDiscoverCard({ kind: 'trending', entry }).caption)
        .toEqual({ kind: 'watchers', count });
    },
  );

  it('should caption an anticipated movie with its list count and its release date', () => {
    expect(
      toDiscoverCard({ kind: 'anticipated', entry: ANTICIPATED_HERETIC })
        .caption,
    ).toEqual({
      kind: 'lists',
      count: 127434,
      releasedAt: new Date('2024-11-08T00:00:00.000Z'),
    });
  });

  it('should caption an anticipated show with its list count and its first air time', () => {
    expect(
      toDiscoverCard({ kind: 'anticipated', entry: ANTICIPATED_SILO }).caption,
    ).toEqual({
      kind: 'lists',
      count: 127434,
      releasedAt: new Date('2023-05-05T01:00:00.000Z'),
    });
  });

  it.each([
    {
      type: 'movie',
      entry: assertDefined(MoviesWatchedMappedMock.at(0)),
      media: { type: 'movie', title: 'Heretic', year: 2024 },
      caption: { kind: 'watchers', count: 4821, plays: 6013 },
    },
    {
      type: 'show',
      entry: assertDefined(ShowsWatchedMappedMock.at(0)),
      media: { type: 'show', title: 'Silo', year: 2023 },
      caption: { kind: 'watchers', count: 9034, plays: 51288 },
    },
  ])(
    'should caption a watched $type with its watchers and its plays',
    ({ entry, media, caption }) => {
      const card = toDiscoverCard({ kind: 'watched', entry });

      expect(card.media).toEqual(media);
      expect(card.caption).toEqual(caption);
    },
  );

  it.each([
    {
      type: 'movie',
      entry: assertDefined(MoviesFavoritedMappedMock.at(0)),
      media: { type: 'movie', title: 'Heretic', year: 2024 },
      count: 2210,
    },
    {
      type: 'show',
      entry: assertDefined(ShowsFavoritedMappedMock.at(0)),
      media: { type: 'show', title: 'Silo', year: 2023 },
      count: 3180,
    },
  ])(
    'should caption a favorited $type with the people who favorited it',
    ({ entry, media, count }) => {
      const card = toDiscoverCard({ kind: 'favorited', entry });

      expect(card.media).toEqual(media);
      expect(card.caption).toEqual({ kind: 'favorited', count });
    },
  );

  it.each(['popular', 'recommendations'] as const)(
    'should give a %s card no caption',
    (kind) => {
      const card = toDiscoverCard({
        kind,
        entry: assertDefined(MoviesPopularMappedMock.at(0)),
      });

      expect(card.media).toEqual({
        type: 'movie',
        title: 'Heretic',
        year: 2024,
      });
      expect(card.caption).toBeUndefined();
    },
  );

  it('should caption a box office movie with its revenue', () => {
    const card = toDiscoverCard({
      kind: 'boxoffice',
      entry: assertDefined(MoviesBoxOfficeMappedMock.at(0)),
    });

    expect(card.media).toEqual({ type: 'movie', title: 'Heretic', year: 2024 });
    expect(card.caption).toEqual({ kind: 'revenue', amount: 29000000 });
  });

  it('should give a box office movie with no revenue no caption', () => {
    expect(
      toDiscoverCard({ kind: 'boxoffice', entry: MovieHereticMappedMock })
        .caption,
    ).toBeUndefined();
  });
});
