import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { HUGH_GRANT } from '$mocks/data/search/HUGH_GRANT.ts';
import { PersonSearchMappedMock } from '$mocks/data/search/mapped/PersonSearchMappedMock.ts';
import { PersonSearchResponseMock } from '$mocks/data/search/response/PersonSearchResponseMock.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { describeSearchQuery } from '$test/beds/query/describeSearchQuery.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { describe, expect, it } from 'vitest';
import { searchPeopleQuery } from './searchPeopleQuery.ts';

describeSearchQuery({
  name: 'searchPeopleQuery',
  query: searchPeopleQuery,
  path: '/search/person',
  response: PersonSearchResponseMock,
  mapped: PersonSearchMappedMock,
});

describe('searchPeopleQuery', () => {
  it('should keep a person with no Known For department', async () => {
    const { person, ...hit } = assertDefined(PersonSearchResponseMock.at(0));
    servePaged({
      url: SEARCH_URL,
      body: [{ ...hit, person: { ...person, known_for_department: null } }],
    });

    const people = await readFetchedEntries(
      searchPeopleQuery({ query: 'hugh grant', limit: 36 }),
    );

    expect(people).toEqual([
      { ...HUGH_GRANT, knownFor: null },
    ]);
  });
});
