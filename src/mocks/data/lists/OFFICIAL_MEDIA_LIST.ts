import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { OfficialListsMappedMock } from '$mocks/data/lists/mapped/OfficialListsMappedMock.ts';

export const OFFICIAL_MEDIA_LIST = assertDefined(OfficialListsMappedMock.at(0));
