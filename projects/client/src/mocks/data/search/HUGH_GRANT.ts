import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PersonSearchMappedMock } from '$mocks/data/search/mapped/PersonSearchMappedMock.ts';

export const HUGH_GRANT = assertDefined(PersonSearchMappedMock.at(0));
