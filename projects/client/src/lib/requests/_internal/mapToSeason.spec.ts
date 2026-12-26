import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { ShowSiloSeasonsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonsResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToSeason } from './mapToSeason.ts';

const SILO_SEASON_ONE = assertDefined(ShowSiloSeasonsResponseMock.at(0));

describe('mapToSeason', () => {
  it("should carry the season's vote count", () => {
    expect(mapToSeason(SILO_SEASON_ONE).votes).toBe(SILO_SEASON_ONE.votes);
  });

  it('should read a season with no vote count as null', () => {
    const { votes: _, ...unvoted } = SILO_SEASON_ONE;

    expect(mapToSeason(unvoted).votes).toBeNull();
  });

  it('should read a season with no air date as airing at the end of time', () => {
    expect(mapToSeason({ ...SILO_SEASON_ONE, first_aired: undefined }).airDate)
      .toEqual(MAX_DATE);
  });

  it('should read no poster for a season with none', () => {
    const images = { poster: [], thumb: [] };

    expect(mapToSeason({ ...SILO_SEASON_ONE, images }).poster)
      .toBeUndefined();
  });

  it('should map a poster at the media host into every display size', () => {
    const season = mapToSeason({
      ...SILO_SEASON_ONE,
      images: {
        ...assertDefined(SILO_SEASON_ONE.images),
        poster: ['media.trakt.tv/seasons/257490/medium/poster.webp'],
      },
    });

    expect(season.poster?.url).toEqual({
      medium: '/img/seasons/257490/medium/poster.webp',
      thumb: '/img/seasons/257490/thumb/poster.webp',
      full: '/img/seasons/257490/full/poster.webp',
    });
  });
});
