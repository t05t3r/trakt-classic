import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { MOVIE_COMMENTS_PATH } from '#mocks/data/navigation/MOVIE_COMMENTS_PATH.ts';
import { MOVIE_PATH } from '#mocks/data/navigation/MOVIE_PATH.ts';
import { EMPTY_STATUS } from '#test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toAllCommentsLink } from './toAllCommentsLink.ts';

describe('toAllCommentsLink', () => {
  it.each([
    { count: 81, label: 'All 81 comments' },
    { count: 1_234, label: 'All 1,234 comments' },
    { count: 1, label: 'All 1 comment' },
  ])('should read $label for a total of $count', ({ count, label }) => {
    expect(toAllCommentsLink(MOVIE_PATH, { kind: 'ready', data: count })).toEqual({
      href: MOVIE_COMMENTS_PATH,
      label,
    });
  });

  it.each([
    { name: 'while the total loads', total: LOADING_STATUS },
    { name: 'after its read has failed', total: FAILED_STATUS },
    { name: 'at a stale 0', total: EMPTY_STATUS },
  ])('should give no number $name', ({ total }) => {
    expect(toAllCommentsLink(MOVIE_PATH, total)).toEqual({
      href: MOVIE_COMMENTS_PATH,
      label: 'See all comments',
    });
  });
});
