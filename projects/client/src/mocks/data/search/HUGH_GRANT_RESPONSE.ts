import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PersonSearchResponseMock } from '$mocks/data/search/response/PersonSearchResponseMock.ts';

export const HUGH_GRANT_RESPONSE = assertDefined(
  PersonSearchResponseMock.at(0)?.person,
);
