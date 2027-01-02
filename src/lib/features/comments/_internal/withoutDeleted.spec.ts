import type { Paginatable } from '#lib/requests/models/Paginatable.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { describe, expect, it } from 'vitest';
import { withoutDeleted } from './withoutDeleted.ts';

type PageOf = {
  ids: ReadonlyArray<number>;
  current?: number;
  total?: number;
  itemCount?: number;
};

const pageOf = ({
  ids,
  current = 1,
  total = 3,
  itemCount = 21,
}: PageOf): Paginatable<MediaComment> => ({
  entries: ids.map((id) => mediaComment({ id })),
  page: { type: 'paginated', current, total, itemCount },
});

const deleted =
  (...ids: ReadonlyArray<number>) =>
  (id: number) =>
    ids.includes(id);

describe('util: withoutDeleted', () => {
  it('should leave a page that holds no deleted comment as it is', () => {
    const page = pageOf({ ids: [1, 2] });

    expect(withoutDeleted(page, deleted(9))).toEqual(page);
  });

  it('should take each deleted comment out, and the count down with it', () => {
    expect(withoutDeleted(pageOf({ ids: [1, 2, 3] }), deleted(1, 3))).toEqual(
      pageOf({ ids: [2], itemCount: 19 }),
    );
  });

  it('should end the pages before a later page it empties', () => {
    expect(withoutDeleted(pageOf({ ids: [21], current: 3 }), deleted(21))).toEqual(
      pageOf({ ids: [], current: 3, total: 2, itemCount: 20 }),
    );
  });

  it('should keep one page when it empties the first', () => {
    expect(withoutDeleted(pageOf({ ids: [1], total: 1, itemCount: 1 }), deleted(1))).toEqual(
      pageOf({ ids: [], total: 1, itemCount: 0 }),
    );
  });

  it('should keep the pages of a page that came back empty', () => {
    const page = pageOf({ ids: [], current: 5, total: 2 });

    expect(withoutDeleted(page, deleted(1))).toEqual(page);
  });

  it('should count nothing where the answer gave no count', () => {
    const page: Paginatable<MediaComment> = {
      ...pageOf({ ids: [1, 2] }),
      page: { type: 'infinite', current: 1 },
    };

    expect(withoutDeleted(page, deleted(1))).toEqual({
      ...pageOf({ ids: [2] }),
      page: { type: 'infinite', current: 1 },
    });
  });
});
