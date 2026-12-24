import type { PersonalListRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import type { QueryKey } from '@tanstack/query-core';
import { describe, expect, it } from 'vitest';

type DescribePersonalListCacheEntriesProps = {
  name: string;
  query: (list: PersonalListRef) => { queryKey: QueryKey };
};

export function describePersonalListCacheEntries(
  { name, query }: DescribePersonalListCacheEntriesProps,
) {
  const keyOf = (list: PersonalListRef) => query(list).queryKey;

  describe(name, () => {
    it("should cache two owners' lists of one slug apart", () => {
      expect(keyOf({ ...FOREIGN_LIST, user: 'other' }))
        .not.toEqual(keyOf(FOREIGN_LIST));
    });

    it('should cache two lists of one owner apart', () => {
      expect(keyOf({ ...FOREIGN_LIST, slug: 'other' }))
        .not.toEqual(keyOf(FOREIGN_LIST));
    });
  });
}
