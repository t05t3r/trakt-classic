import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonEpisodesMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloSeasonEpisodesMappedMock.ts';
import { ShowSiloSeasonEpisodesResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloSeasonEpisodesResponseMock.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { describe, expect, it } from 'vitest';
import { showSeasonEpisodesQuery } from './showSeasonEpisodesQuery.ts';
import { readFetchedData } from '#test/beds/query/readFetchedData.ts';

describe('showSeasonEpisodesQuery', () => {
  it('should query season episodes for Silo (2023)', async () => {
    const result = await readFetchedData(
      showSeasonEpisodesQuery({
        slug: ShowSiloMappedMock.slug,
        season: assertDefined(ShowSiloSeasonEpisodesResponseMock.at(0)).season,
      }),
    );

    expect(result).to.deep.equal(ShowSiloSeasonEpisodesMappedMock);
  });
});
