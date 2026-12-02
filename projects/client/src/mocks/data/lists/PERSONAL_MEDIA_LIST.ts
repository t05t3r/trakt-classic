import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SiloListsMappedMock } from '$mocks/data/summary/shows/silo/mapped/SiloListsMappedMock.ts';

export const PERSONAL_MEDIA_LIST = assertDefined(SiloListsMappedMock.at(0));
