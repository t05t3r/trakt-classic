import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import type { QueryKey } from '@tanstack/query-core';
import { describe, expect, it } from 'vitest';

type DescribeListCacheEntriesProps = {
  name: string;
  query: (list: ListRef) => { queryKey: QueryKey };
};

export function describeListCacheEntries(
  { name, query }: DescribeListCacheEntriesProps,
) {
  const keyOf = (list: ListRef) => query(list).queryKey;

  describe(name, () => {
    it("should cache two owners' lists of one slug apart", () => {
      expect(keyOf({ ...FOREIGN_LIST, user: 'other' }))
        .not.toEqual(keyOf(FOREIGN_LIST));
    });

    it('should cache two lists of one owner apart', () => {
      expect(keyOf({ ...FOREIGN_LIST, slug: 'other' }))
        .not.toEqual(keyOf(FOREIGN_LIST));
    });

    it('should cache two official lists apart', () => {
      expect(keyOf({ ...OFFICIAL_LIST, id: OFFICIAL_LIST.id + 1 }))
        .not.toEqual(keyOf(OFFICIAL_LIST));
    });

    it('should cache a personal and an official list apart', () => {
      expect(keyOf(FOREIGN_LIST)).not.toEqual(keyOf(OFFICIAL_LIST));
    });
  });
}
