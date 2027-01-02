import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { COLLABORATIONS_URL } from '#mocks/data/users/COLLABORATIONS_URL.ts';
import { CollaborationListsMappedMock } from '#mocks/data/users/mapped/CollaborationListsMappedMock.ts';
import { CollaborationListsResponseMock } from '#mocks/data/users/response/CollaborationListsResponseMock.ts';
import { createTestBedQuery } from '#test/beds/query/createTestBedQuery.ts';
import { describeExtendedQuery } from '#test/beds/query/describeExtendedQuery.ts';
import { observeInvalidation } from '#test/beds/query/observeInvalidation.ts';
import { readFetchedData } from '#test/beds/query/readFetchedData.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { collaborationListsQuery } from './collaborationListsQuery.ts';

describeExtendedQuery({
  name: 'collaborationListsQuery',
  subject: 'the lists the viewer collaborates on',
  query: () => collaborationListsQuery(),
  extended: 'images',
  url: COLLABORATIONS_URL,
  response: CollaborationListsResponseMock,
  mapped: CollaborationListsMappedMock,
});

describe('collaborationListsQuery', () => {
  it('should read no lists for a viewer with no collaborations', async () => {
    recordSearches(COLLABORATIONS_URL, []);

    expect(await readFetchedData(collaborationListsQuery())).toEqual([]);
  });

  it('should refetch when an item is listed', async () => {
    const invalidate = await observeInvalidation(() =>
      createTestBedQuery(collaborationListsQuery()),
    );

    expect(await invalidate(InvalidateAction.Listed)).toEqual([
      'GET /users/me/lists/collaborations',
    ]);
  });
});
