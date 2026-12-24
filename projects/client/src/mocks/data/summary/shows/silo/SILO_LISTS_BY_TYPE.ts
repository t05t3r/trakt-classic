import { OfficialListsMappedMock } from '$mocks/data/lists/mapped/OfficialListsMappedMock.ts';
import { SiloListsMappedMock } from '$mocks/data/summary/shows/silo/mapped/SiloListsMappedMock.ts';

// Each type's lists, as an answer with no page headers reads: its count unknown.
export const SILO_LISTS_BY_TYPE = {
  official: { lists: OfficialListsMappedMock, count: undefined },
  personal: { lists: SiloListsMappedMock, count: undefined },
};
