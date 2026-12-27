import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { describe, expect, it } from 'vitest';
import { withWritten } from './withWritten.ts';

const commentsOf = (...ids: ReadonlyArray<number>) =>
  ids.map((id) => mediaComment({ id }));

const pageOf = (
  ids: ReadonlyArray<number>,
  itemCount?: number,
): Paginatable<MediaComment> => ({
  entries: commentsOf(...ids),
  page: { type: 'paginated', current: 2, total: 3, itemCount },
});

const NONE = { first: [], last: [] };

describe('util: withWritten', () => {
  it('should leave a page as it is with nothing written', () => {
    expect(withWritten(pageOf([1, 2], 21), NONE)).toEqual(pageOf([1, 2], 21));
  });

  it('should put a new comment first and count it', () => {
    expect(withWritten(pageOf([1, 2], 21), { ...NONE, first: commentsOf(9) }))
      .toEqual(pageOf([9, 1, 2], 22));
  });

  it('should move one the page holds already first, without counting it again', () => {
    expect(withWritten(pageOf([1, 9], 21), { ...NONE, first: commentsOf(9) }))
      .toEqual(pageOf([9, 1], 21));
  });

  it('should put a reply last until the page holds it', () => {
    const written = { ...NONE, last: commentsOf(9) };

    expect(withWritten(pageOf([1, 2], 2), written))
      .toEqual(pageOf([1, 2, 9], 3));
    expect(withWritten(pageOf([9, 2], 2), written)).toEqual(pageOf([9, 2], 2));
  });

  it('should count nothing where the answer gave no count', () => {
    expect(withWritten(pageOf([1]), { ...NONE, first: commentsOf(9) }))
      .toEqual(pageOf([9, 1]));
  });
});
