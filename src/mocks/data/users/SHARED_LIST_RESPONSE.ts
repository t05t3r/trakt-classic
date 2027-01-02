import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { CollaborationListsResponseMock } from '#mocks/data/users/response/CollaborationListsResponseMock.ts';

export const SHARED_LIST_RESPONSE = assertDefined(
  CollaborationListsResponseMock.at(0),
);
