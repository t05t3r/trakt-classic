import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { describe, expect, it } from 'vitest';
import { sortMediaLists } from './sortMediaLists.ts';

type ListValues = Pick<
  MediaListSummary,
  'likeCount' | 'commentCount' | 'count' | 'createdAt' | 'updatedAt'
>;

const list = (slug: string, values: ListValues): MediaListSummary => ({
  ...PERSONAL_MEDIA_LIST,
  slug,
  ...values,
});

// Given in the viewer's order; each sort puts a different list first.
const LISTS = [
  list('first', {
    likeCount: 1,
    commentCount: 30,
    count: 2,
    createdAt: new Date('2021-01-01'),
    updatedAt: new Date('2024-01-01'),
  }),
  list('second', {
    likeCount: 20,
    commentCount: 1,
    count: 300,
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2025-01-01'),
  }),
  list('third', {
    likeCount: 300,
    commentCount: 2,
    count: 1,
    createdAt: new Date('2022-01-01'),
    updatedAt: new Date('2023-01-01'),
  }),
];

const slugsOf = (lists: ReadonlyArray<MediaListSummary>) =>
  lists.map(({ slug }) => slug);

describe('sortMediaLists', () => {
  it('should keep the given order at Popularity', () => {
    expect(slugsOf(sortMediaLists(LISTS, 'popular')))
      .toEqual(['first', 'second', 'third']);
  });

  it.each(
    [
      { sort: 'likes', slugs: ['third', 'second', 'first'] },
      { sort: 'comments', slugs: ['first', 'third', 'second'] },
      { sort: 'items', slugs: ['second', 'first', 'third'] },
      { sort: 'added', slugs: ['third', 'first', 'second'] },
      { sort: 'updated', slugs: ['second', 'first', 'third'] },
    ] as const,
  )('should sort by $sort, most first', ({ sort, slugs }) => {
    expect(slugsOf(sortMediaLists(LISTS, sort))).toEqual(slugs);
  });

  it('should keep the given order among equal values', () => {
    const tied = LISTS.map((tie) => ({ ...tie, likeCount: 7 }));

    expect(slugsOf(sortMediaLists(tied, 'likes')))
      .toEqual(['first', 'second', 'third']);
  });
});
