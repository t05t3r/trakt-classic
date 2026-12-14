import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { QueryKey } from '@tanstack/query-core';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type Filter = FilterParams['filter'];

type DescribeIgnoreWatchedProps = {
  url: string;
  response: JsonBodyType;
  read: (filter?: Filter) => Promise<unknown>;
  keyOf: (filter?: Filter) => QueryKey;
};

const UNWATCHED: Filter = { ignore_watched: true };

export function describeIgnoreWatched(
  { url, response, read, keyOf }: DescribeIgnoreWatchedProps,
) {
  describe('ignore_watched', () => {
    it('should send ignore_watched under the filter', async () => {
      const searches = recordSearches(url, response);

      await read(UNWATCHED);

      expect(searches.map((search) => search.get('ignore_watched'))).toEqual([
        'true',
      ]);
    });

    it('should cache the unwatched list apart', () => {
      expect(keyOf(UNWATCHED)).not.toEqual(keyOf());
    });
  });
}
