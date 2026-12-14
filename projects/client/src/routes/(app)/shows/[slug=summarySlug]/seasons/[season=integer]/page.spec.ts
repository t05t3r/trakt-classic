import { showSeasonSummaryQuery } from '$lib/requests/queries/shows/showSeasonSummaryQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { SILO_MISSING_SEASON } from '$mocks/data/shows/SILO_MISSING_SEASON.ts';
import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';

const SLUG = ShowSiloMappedMock.slug;
const SEASON = SeasonSiloMappedMock.number;

const runLoad = (season = SEASON) =>
  mockLoadEvent({
    load,
    params: { slug: SLUG, season: String(season) },
  }).run();

describe('load: season summary', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it('should leave the season summary in the query cache for the page', async () => {
    const queryClient = await runLoad();

    expect(
      queryClient.getQueryData(
        showSeasonSummaryQuery({ slug: SLUG, season: SEASON }).queryKey,
      ),
    ).toEqual(SeasonSiloMappedMock);
  });

  it("should leave the show's summary in the query cache for the page", async () => {
    const queryClient = await runLoad();

    expect(queryClient.getQueryData(showSummaryQuery({ slug: SLUG }).queryKey))
      .toEqual(ShowSiloMappedMock);
  });

  it('should raise a 404 for a season the show does not have', async () => {
    expect(await httpErrorStatus(() => runLoad(SILO_MISSING_SEASON))).toBe(404);
  });
});
