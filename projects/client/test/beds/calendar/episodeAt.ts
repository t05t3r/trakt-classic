import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

type EpisodeAtParams = {
  id: number;
  airsAt: string;
  showId?: number;
  season?: number;
  number?: number;
};

export function episodeAt(
  {
    id,
    airsAt,
    showId = ShowSiloMappedMock.id,
    season = EpisodeSiloMappedMock.season,
    number = EpisodeSiloMappedMock.number,
  }: EpisodeAtParams,
): Extract<CalendarEntry, { kind: 'episode' }> {
  return {
    kind: 'episode',
    show: { ...ShowSiloMappedMock, id: showId },
    episode: {
      ...EpisodeSiloMappedMock,
      id,
      key: `episode-${id}`,
      season,
      number,
    },
    airsAt: new Date(airsAt),
  };
}
