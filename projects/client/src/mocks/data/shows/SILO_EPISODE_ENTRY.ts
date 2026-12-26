import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const SILO_EPISODE_ENTRY: TitleEntry = {
  type: 'episode',
  entry: { episode: EpisodeSiloMappedMock, show: ShowSiloMappedMock },
};
