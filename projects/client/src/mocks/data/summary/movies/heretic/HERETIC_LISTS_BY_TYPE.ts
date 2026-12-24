import { OfficialListsMappedMock } from '$mocks/data/lists/mapped/OfficialListsMappedMock.ts';
import { HereticListsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/HereticListsMappedMock.ts';

// Each type's lists, as an answer with no page headers reads: its count unknown.
export const HERETIC_LISTS_BY_TYPE = {
  official: { lists: OfficialListsMappedMock, count: undefined },
  personal: { lists: HereticListsMappedMock, count: undefined },
};
