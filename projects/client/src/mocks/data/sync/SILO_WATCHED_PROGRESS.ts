import type { WatchedShowProgress } from '$lib/requests/queries/sync/watchedShowsProgressQuery.ts';
import { DEVS_WATCHED_PROGRESS } from '$mocks/data/sync/DEVS_WATCHED_PROGRESS.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';

// Silo's row, its counts and date Silo's own progress, so the cached flags agree with it.
export const SILO_WATCHED_PROGRESS: WatchedShowProgress = {
  ...DEVS_WATCHED_PROGRESS,
  show: ShowSiloMappedMock,
  total: ShowSiloProgressMappedMock.total,
  completed: ShowSiloProgressMappedMock.completed,
  lastWatchedAt: ShowSiloProgressMappedMock.lastWatchedAt,
};
