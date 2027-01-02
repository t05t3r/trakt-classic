import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_EPISODE_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_EPISODE_OFFICIAL_LISTS_URL.ts';
import { SILO_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_OFFICIAL_LISTS_URL.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_SEASON_OFFICIAL_LISTS_URL.ts';
import { SECOND_LIST_RESPONSE } from '$mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { titleListsQuery } from './titleListsQuery.ts';

describe('titleListsQuery', () => {
  it.each([
    { address: HERETIC_ADDRESS, url: HERETIC_OFFICIAL_LISTS_URL },
    { address: SILO_ADDRESS, url: SILO_OFFICIAL_LISTS_URL },
    { address: SILO_SEASON_ADDRESS, url: SILO_SEASON_OFFICIAL_LISTS_URL },
    { address: SILO_EPISODE_ADDRESS, url: SILO_EPISODE_OFFICIAL_LISTS_URL },
  ])(
    'should read the lists of the $address.type at the address, as asked',
    async ({ address, url }) => {
      const searches = recordSearches(
        url.replace('/popular', '/likes'),
        [SECOND_LIST_RESPONSE],
      );

      const data = await readFetchedData(
        titleListsQuery({
          address,
          type: 'official',
          sort: 'likes',
          page: 2,
          limit: 30,
        }),
      );

      expect(data?.entries.map(({ name }) => name))
        .toEqual([SECOND_LIST_RESPONSE.name]);
      expect(searches.map((search) => Object.fromEntries(search)))
        .toEqual([expect.objectContaining({ page: '2', limit: '30' })]);
    },
  );
});
