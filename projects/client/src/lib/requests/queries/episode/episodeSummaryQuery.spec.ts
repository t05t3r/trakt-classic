import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { SILO_EPISODE_SUMMARY_URL } from '$mocks/data/shows/SILO_EPISODE_SUMMARY_URL.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { describeSummaryQuery } from '$test/beds/query/describeSummaryQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { episodeSummaryQuery } from './episodeSummaryQuery.ts';

const EPISODE_ZERO_PATH =
  `/shows/${ShowSiloResponseMock.ids.slug}/seasons/${EpisodeSiloResponseMock.season}/episodes/0`;

const siloEpisodeQuery = (episode = SILO_EPISODE_PARAMS.episode) =>
  episodeSummaryQuery({ ...SILO_EPISODE_PARAMS, episode });

describeSummaryQuery({
  name: 'episodeSummaryQuery',
  subject: 'a Silo (2023) episode',
  query: siloEpisodeQuery,
  url: SILO_EPISODE_SUMMARY_URL,
  response: EpisodeSiloResponseMock,
  mapped: EpisodeSiloMappedMock,
});

describe('episodeSummaryQuery', () => {
  it('should keep an episode 0 in the request path', async () => {
    server.use(
      http.get(
        `http://localhost${EPISODE_ZERO_PATH}`,
        () => HttpResponse.json({ ...EpisodeSiloResponseMock, number: 0 }),
      ),
    );

    const requests = await captureRequests(
      () => readFetchedData(siloEpisodeQuery(0)),
      { pathIncludes: '/shows/' },
    );

    expect(requests).toEqual([`GET ${EPISODE_ZERO_PATH}`]);
  });
});
