import { fixNow } from '#test/beds/date/fixNow.ts';
import { describe, expect, it } from 'vitest';
import { isDeleteBlocked } from './isDeleteBlocked.ts';

describe('util: isDeleteBlocked', () => {
  it.each([
    { name: 'two weeks old with a reply', at: '15', replies: 1, blocked: true },
    { name: 'older with replies', at: '02', replies: 9, blocked: true },
    { name: 'younger with a reply', at: '16', replies: 1, blocked: false },
    { name: 'older with no reply', at: '02', replies: 0, blocked: false },
  ])('should tell of a comment $name: $blocked', ({ at, replies, blocked }) => {
    fixNow(new Date('2026-03-29T12:00:00Z'));

    expect(
      isDeleteBlocked({
        createdAt: new Date(`2026-03-${at}T12:00:00Z`),
        replyCount: replies,
      }),
    ).toBe(blocked);
  });
});
