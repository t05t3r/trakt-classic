import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import { time } from '$lib/utils/timing/time.ts';
import { MATT_DAMON_SUMMARY_URL } from '$mocks/data/people/MATT_DAMON_SUMMARY_URL.ts';
import { MattDamonMappedMock } from '$mocks/data/people/mapped/MattDamonMappedMock.ts';
import { NO_HEADSHOT } from '$mocks/data/people/NO_HEADSHOT.ts';
import { DavidKeighleyResponseMock } from '$mocks/data/people/response/DavidKeighleyResponseMock.ts';
import { MattDamonResponseMock } from '$mocks/data/people/response/MattDamonResponseMock.ts';
import { MickeyShilowichResponseMock } from '$mocks/data/people/response/MickeyShilowichResponseMock.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { personSummaryQuery } from './personSummaryQuery.ts';

const readPerson = (slug: string) =>
  readFetchedData(personSummaryQuery({ slug }));

const readMattDamon = () => readPerson(MattDamonMappedMock.slug);

describe('personSummaryQuery', () => {
  it('should query the summary of Matt Damon', async () => {
    expect(await readMattDamon()).toEqual(MattDamonMappedMock);
  });

  it('should ask for the full person with markdown, without images', async () => {
    const searches = recordSearches(
      MATT_DAMON_SUMMARY_URL,
      MattDamonResponseMock,
    );

    await readMattDamon();

    expect(searches.map((search) => search.get('extended'))).toEqual([
      'full,markdown',
    ]);
  });

  it('should read a person with no biography and no images', async () => {
    expect(await readPerson(DavidKeighleyResponseMock.ids.slug)).toMatchObject({
      biography: '',
      department: 'production',
      deathDate: new Date(2025, 7, 28),
      headshot: NO_HEADSHOT,
      fanart: { url: { full: PLACEHOLDERS.fanart } },
    });
  });

  it('should read no link for a person with no social ids', async () => {
    expect(await readPerson(MickeyShilowichResponseMock.ids.slug))
      .toMatchObject({
        social: { wikipedia: null, instagram: null, wikidata: null },
      });
  });

  it('should keep a department the API schema lacks', async () => {
    recordSearches(MATT_DAMON_SUMMARY_URL, {
      ...MattDamonResponseMock,
      known_for_department: 'stunts',
    });

    expect(await readMattDamon()).toMatchObject({ department: 'stunts' });
  });

  it('should read a homepage as an https address', async () => {
    recordSearches(MATT_DAMON_SUMMARY_URL, {
      ...MattDamonResponseMock,
      homepage: 'http://example.com',
    });

    expect(await readMattDamon()).toMatchObject({
      homepage: 'https://example.com',
    });
  });

  it('should keep its data fresh for 12 hours', () => {
    expect(personSummaryQuery({ slug: 'matt-damon' }).staleTime)
      .toBe(time.hours(12));
  });
});
