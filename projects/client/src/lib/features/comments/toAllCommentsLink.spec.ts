import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toAllCommentsLink } from './toAllCommentsLink.ts';

const TITLE = '/movies/heretic-2024';

describe('toAllCommentsLink', () => {
  it.each([
    { count: 81, label: 'All 81 comments' },
    { count: 1_234, label: 'All 1,234 comments' },
    { count: 1, label: 'All 1 comment' },
  ])('should read $label for a total of $count', ({ count, label }) => {
    expect(toAllCommentsLink(TITLE, { kind: 'ready', data: count }))
      .toEqual({ href: '/movies/heretic-2024/comments', label });
  });

  it.each([
    { name: 'while the total loads', total: LOADING_STATUS },
    { name: 'after its read has failed', total: FAILED_STATUS },
    { name: 'at a stale 0', total: { kind: 'empty' } as const },
  ])('should give no number $name', ({ total }) => {
    expect(toAllCommentsLink(TITLE, total)).toEqual({
      href: '/movies/heretic-2024/comments',
      label: 'See all comments',
    });
  });
});
