import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const SILO_ENTRY: TitleEntry = {
  type: 'show',
  entry: ShowSiloMappedMock,
};
