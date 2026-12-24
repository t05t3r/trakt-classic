import { time } from '$lib/utils/timing/time.ts';
import { PeopleThisMonthMappedMock } from '$mocks/data/people/mapped/PeopleThisMonthMappedMock.ts';
import { PEOPLE_THIS_MONTH_URL } from '$mocks/data/people/PEOPLE_THIS_MONTH_URL.ts';
import { PeopleThisMonthResponseMock } from '$mocks/data/people/response/PeopleThisMonthResponseMock.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { peopleThisMonthQuery } from './peopleThisMonthQuery.ts';

describe('peopleThisMonthQuery', () => {
  it('should map every person of the month, those who have died included', async () => {
    expect(await readFetchedData(peopleThisMonthQuery()))
      .toEqual(PeopleThisMonthMappedMock);
  });

  it('should send no search params', async () => {
    const searches = recordSearches(PEOPLE_THIS_MONTH_URL, []);

    await readFetchedData(peopleThisMonthQuery());

    expect(searches.map(String)).toEqual(['']);
  });

  it.each([
    {
      name: 'a department the API schema lacks',
      fields: { known_for_department: 'stunts' },
      mapped: { knownFor: null },
    },
    {
      name: 'an unread field of another shape',
      fields: { gender: 7, updated_at: 'soon' },
      mapped: {},
    },
  ])('should keep a person with $name', async ({ fields, mapped }) => {
    recordSearches(
      PEOPLE_THIS_MONTH_URL,
      PeopleThisMonthResponseMock.map((person) => ({ ...person, ...fields })),
    );

    expect(await readFetchedData(peopleThisMonthQuery())).toEqual(
      PeopleThisMonthMappedMock.map((person) => ({ ...person, ...mapped })),
    );
  });

  it('should fail with the status of a failed response', async () => {
    failOnce(PEOPLE_THIS_MONTH_URL);

    const { error } = await readFetchedResult(() =>
      createTestBedQuery(peopleThisMonthQuery())
    );

    expect(error).toMatchObject({ detail: { status: 404 } });
  });

  it('should keep its data fresh for 3 hours', () => {
    expect(peopleThisMonthQuery().staleTime).toBe(time.hours(3));
  });
});
