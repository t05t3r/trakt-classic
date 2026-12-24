import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { describe, expect, it } from 'vitest';
import { listItemIdsQuery } from './listItemIdsQuery.ts';
import { ownListItemIdsQuery } from './ownListItemIdsQuery.ts';

describe('ownListItemIdsQuery', () => {
  it("should share the cache entry of the signed-in user's personal List of that id", () => {
    const { trakt: id } = LIST_RESPONSE.ids;

    expect(ownListItemIdsQuery(id).queryKey).toEqual(
      listItemIdsQuery({
        list: { kind: 'personal', user: 'me', slug: String(id) },
      }).queryKey,
    );
  });
});
