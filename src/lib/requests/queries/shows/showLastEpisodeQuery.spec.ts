import { SILO_LAST_EPISODE_URL } from '#mocks/data/shows/SILO_LAST_EPISODE_URL.ts';
import { ShowSiloLastEpisodeMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloLastEpisodeMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloLastEpisodeResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloLastEpisodeResponseMock.ts';
import { noContent } from '#mocks/noContent.ts';
import { server } from '#mocks/server.ts';
import { describeExtendedQuery } from '#test/beds/query/describeExtendedQuery.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { showLastEpisodeQuery } from './showLastEpisodeQuery.ts';
import { readFetchedData } from '#test/beds/query/readFetchedData.ts';

const query = () => showLastEpisodeQuery({ slug: ShowSiloMappedMock.slug });

describeExtendedQuery({
  name: 'showLastEpisodeQuery',
  subject: 'the last aired episode of Silo (2023)',
  query,
  extended: 'full,images',
  url: SILO_LAST_EPISODE_URL,
  response: ShowSiloLastEpisodeResponseMock,
  mapped: ShowSiloLastEpisodeMappedMock,
});

describe('showLastEpisodeQuery', () => {
  it('should read null when nothing has aired', async () => {
    server.use(http.get(SILO_LAST_EPISODE_URL, noContent));

    expect(await readFetchedData(query())).toBeNull();
  });
});
