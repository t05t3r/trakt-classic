import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import { SILO_MISSING_SEASON } from '$mocks/data/shows/SILO_MISSING_SEASON.ts';
import { SILO_SEASON_SUMMARY_URL } from '$mocks/data/shows/SILO_SEASON_SUMMARY_URL.ts';
import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { SeasonSiloResponseMock } from '$mocks/data/summary/seasons/silo/response/SeasonSiloResponseMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { server } from '$mocks/server.ts';
import { describeSummaryQuery } from '$test/beds/query/describeSummaryQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { showSeasonSummaryQuery } from './showSeasonSummaryQuery.ts';

const SPECIALS_PATH =
  `/shows/${ShowSiloMappedMock.slug}/seasons/${SPECIALS}/info`;

const siloSeasonQuery = (season = SeasonSiloMappedMock.number) =>
  showSeasonSummaryQuery({ slug: ShowSiloMappedMock.slug, season });

describeSummaryQuery({
  name: 'showSeasonSummaryQuery',
  subject: 'Silo season 1',
  query: siloSeasonQuery,
  url: SILO_SEASON_SUMMARY_URL,
  response: SeasonSiloResponseMock,
  mapped: SeasonSiloMappedMock,
});

describe('showSeasonSummaryQuery', () => {
  it('should read null for a season the show does not have', async () => {
    expect(await readFetchedData(siloSeasonQuery(SILO_MISSING_SEASON)))
      .toBeNull();
  });

  it('should keep a season 0 in the request path', async () => {
    server.use(
      http.get(
        `http://localhost${SPECIALS_PATH}`,
        () =>
          HttpResponse.json({ ...SeasonSiloResponseMock, number: SPECIALS }),
      ),
    );

    const requests = await captureRequests(
      () => readFetchedData(siloSeasonQuery(SPECIALS)),
      { pathIncludes: '/shows/' },
    );

    expect(requests).toEqual([`GET ${SPECIALS_PATH}`]);
  });
});
