import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';
import { SeasonSiloMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const SILO_SEASON_ENTRY: TitleEntry = {
  type: 'season',
  entry: { season: SeasonSiloMappedMock, show: ShowSiloMappedMock },
};
