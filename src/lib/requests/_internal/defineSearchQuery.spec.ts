import { PersonSearchResponseMock } from '$mocks/data/search/response/PersonSearchResponseMock.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { mapToEntries } from '$test/beds/query/mapToEntries.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { waitFor } from '@testing-library/svelte';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  defineSearchQuery,
  type SearchQueryParams,
} from './defineSearchQuery.ts';

const PANEL = { query: 'hugh', page: 1, limit: 5 };
const RESULTS = { ...PANEL, limit: 36 };

const nameSearchQuery = defineSearchQuery({
  key: 'nameSearch',
  apiType: () => 'person',
  mapHit: ({ person }) => person?.name,
  entrySchema: z.string(),
});

const readNames = (params: SearchQueryParams) =>
  readFetchedResult(() => createTestBedInfiniteQuery(nameSearchQuery(params)));

// Starts the newer read while the older one is in flight, then answers both.
async function readBoth(older: SearchQueryParams, newer: SearchQueryParams) {
  const held = holdResponse(() => HttpResponse.json(PersonSearchResponseMock));
  const searches = recordSearches(SEARCH_URL, held.answer);

  const olderRead = readNames(older);
  await held.requested;
  const newerRead = readNames(newer);
  await waitFor(() => expect(searches).toHaveLength(2));
  held.release();

  return { older: await olderRead, newer: await newerRead };
}

describe('defineSearchQuery', () => {
  it.each([
    {
      name: 'the panel',
      newer: PANEL,
      other: 'the results page',
      older: RESULTS,
    },
    {
      name: 'the results page',
      newer: RESULTS,
      other: 'the panel',
      older: PANEL,
    },
  ])(
    'should leave a read of $other in flight when $name reads the same type',
    async (reads) => {
      const { older, newer } = await readBoth(reads.older, reads.newer);

      expect(mapToEntries(older)).toEqual(['Hugh Grant']);
      expect(mapToEntries(newer)).toEqual(['Hugh Grant']);
    },
  );

  it('should abort the read of an older term at the same type and limit', async () => {
    const { older, newer } = await readBoth(PANEL, {
      ...PANEL,
      query: 'hugh grant',
    });

    expect(older.error?.name).toBe('AbortError');
    expect(mapToEntries(newer)).toEqual(['Hugh Grant']);
  });

  it('should not retry a failed read', async () => {
    const searches = recordSearches(
      SEARCH_URL,
      () => new HttpResponse(null, { status: 503 }),
    );

    const { isError } = await readNames(PANEL);

    expect(isError).toBe(true);
    expect(searches).toHaveLength(1);
  });

  it.each([
    { name: 'term', params: { ...PANEL, query: 'hugo' } },
    { name: 'page', params: { ...PANEL, page: 2 } },
    { name: 'limit', params: RESULTS },
  ])('should cache each $name apart', ({ params }) => {
    expect(nameSearchQuery(params).queryKey).not.toEqual(
      nameSearchQuery(PANEL).queryKey,
    );
  });
});
