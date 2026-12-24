import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { DEVS_WATCHED_PROGRESS } from '$mocks/data/sync/DEVS_WATCHED_PROGRESS.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toListRows } from './toListRows.ts';

const showOf = (id: number): ShowEntry => ({ ...ShowSiloMappedMock, id });

const servedOf = (id: number) => ({
  ...DEVS_WATCHED_PROGRESS,
  show: showOf(id),
});

describe('toListRows', () => {
  it('should keep only the served rows whose show the list holds', () => {
    const rows = toListRows({
      served: [servedOf(1), servedOf(2), servedOf(3)],
      list: { ids: new Set([3, 1]), addable: [] },
    });

    expect(rows).toEqual([servedOf(1), servedOf(3)]);
  });

  it('should add an unstarted row for each addable show that has no served row', () => {
    const added: ShowEntry = {
      ...showOf(2),
      episode: { count: 10 },
      totalRuntime: 520,
    };

    const rows = toListRows({
      served: [servedOf(1)],
      list: { ids: new Set([1, 2]), addable: [showOf(1), added] },
    });

    expect(rows).toEqual([
      servedOf(1),
      {
        show: added,
        total: 10,
        completed: 0,
        minutesLeft: 520,
        lastWatchedAt: null,
        plays: 0,
        minutesWatched: 0,
        nextEpisode: null,
        lastEpisode: null,
        isAdded: true,
      },
    ]);
  });
});
