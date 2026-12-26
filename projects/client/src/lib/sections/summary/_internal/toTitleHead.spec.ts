import type { Title } from '$lib/features/summary/stores/useTitle.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeHead } from './toEpisodeHead.ts';
import { toMovieHead } from './toMovieHead.ts';
import { toSeasonHead } from './toSeasonHead.ts';
import { toShowHead } from './toShowHead.ts';
import { toTitleHead } from './toTitleHead.ts';

const POSTER = '/img/seasons/000/257/490/posters/thumb/091450c60d.jpg.webp';

// An address whose slug is not the entry's own, as a page opened by an id has.
const ID = '180770';

describe('toTitleHead', () => {
  it.each<{ title: Title; head: unknown; href: string }>([
    {
      title: {
        type: 'movie',
        address: { type: 'movie', slug: ID },
        entry: MovieHereticMappedMock,
        collection: OfficialListSummaryMappedMock,
      },
      head: toMovieHead({
        movie: MovieHereticMappedMock,
        collection: OfficialListSummaryMappedMock,
      }),
      href: `/movies/${ID}`,
    },
    {
      title: {
        type: 'show',
        address: { type: 'show', slug: ID },
        entry: ShowSiloMappedMock,
      },
      head: toShowHead({ show: ShowSiloMappedMock }),
      href: `/shows/${ID}`,
    },
    {
      title: {
        type: 'season',
        address: { type: 'season', slug: ID, season: 1 },
        entry: { season: SeasonSiloMappedMock, show: ShowSiloMappedMock },
      },
      head: toSeasonHead({
        slug: ID,
        number: 1,
        season: SeasonSiloMappedMock,
        show: ShowSiloMappedMock,
      }),
      href: `/shows/${ID}/seasons/1`,
    },
    {
      title: {
        type: 'episode',
        address: { type: 'episode', slug: ID, season: 1, episode: 1 },
        entry: { episode: EpisodeSiloMappedMock, show: ShowSiloMappedMock },
        seasonPoster: { src: POSTER },
      },
      head: toEpisodeHead({
        slug: ID,
        season: 1,
        episode: EpisodeSiloMappedMock,
        show: ShowSiloMappedMock,
        poster: POSTER,
      }),
      href: `/shows/${ID}/seasons/1/episodes/1`,
    },
  ])(
    "should give the $title.type's head and its own path at the address",
    ({ title, head, href }) => {
      expect(toTitleHead(title)).toEqual({ head, href });
    },
  );
});
