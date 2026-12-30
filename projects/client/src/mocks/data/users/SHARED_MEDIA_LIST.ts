import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { CollaborationListsMappedMock } from '$mocks/data/users/mapped/CollaborationListsMappedMock.ts';

export const SHARED_MEDIA_LIST = assertDefined(
  CollaborationListsMappedMock.at(0),
);
