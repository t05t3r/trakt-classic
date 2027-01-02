import { SIGNED_IN_ALIAS } from '#lib/utils/url/SIGNED_IN_ALIAS.ts';
import { SHARED_LIST_BY_ID } from '#mocks/data/lists/SHARED_LIST_BY_ID.ts';
import { LIST_RESPONSE } from '#mocks/data/users/LIST_RESPONSE.ts';
import { SHARED_MEDIA_LIST } from '#mocks/data/users/SHARED_MEDIA_LIST.ts';
import { describe, expect, it } from 'vitest';
import { listItemIdsQuery } from './queries/lists/listItemIdsQuery.ts';
import { toPersonalListRef } from './toPersonalListRef.ts';

describe('toPersonalListRef', () => {
  it("should name another user's List by its owner's slug and its id as text", () => {
    expect(toPersonalListRef('harry_du_bois', SHARED_MEDIA_LIST.id))
      .toEqual(SHARED_LIST_BY_ID);
  });

  it("should share the cache entry of the signed-in user's personal List of that id", () => {
    const { trakt: id } = LIST_RESPONSE.ids;

    expect(
      listItemIdsQuery({ list: toPersonalListRef(SIGNED_IN_ALIAS, id) })
        .queryKey,
    ).toEqual(
      listItemIdsQuery({
        list: { kind: 'personal', user: 'me', slug: String(id) },
      }).queryKey,
    );
  });
});
