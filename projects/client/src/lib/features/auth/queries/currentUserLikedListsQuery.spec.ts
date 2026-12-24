import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { renderSnapshot } from '$test/beds/query/renderSnapshot.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { describe, expect, it } from 'vitest';
import { currentUserLikedListsQuery } from './currentUserLikedListsQuery.ts';

describe('currentUserLikedListsQuery', () => {
  it('should read the liked Lists 100 to a page', async () => {
    const searches = recordSearches(
      LIKED_LISTS_URL,
      () => pagedResponse({ body: [] }),
    );
    const { snapshot } = await renderSnapshot(
      currentUserLikedListsQuery(),
      (entries) => entries,
    );

    await readKnown(snapshot);

    expect(searches.map((search) => search.get('limit'))).toEqual(['100']);
  });
});
