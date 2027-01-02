import * as m from '#lib/features/i18n/messages.ts';
import type { EpisodeEntry } from '#lib/requests/models/EpisodeEntry.ts';
import type { MediaCrew } from '#lib/requests/models/MediaCrew.ts';
import type { PersonOrigin } from '#lib/requests/models/PersonOrigin.ts';
import type { ShowEntry } from '#lib/requests/models/ShowEntry.ts';
import type { StatsRow } from '#lib/sections/summary/StatsRow.ts';
import { toEpisodeRuntime } from '#lib/utils/media/toEpisodeRuntime.ts';
import { toCrewRows } from './toCrewRows.ts';
import { toDateOnNetworkValues } from './toDateOnNetworkValues.ts';
import { toMediaMetaRows } from './toMediaMetaRows.ts';
import { toRuntimeValues } from './toRuntimeValues.ts';

type EpisodeStatsInput = {
  episode: EpisodeEntry;
  show: ShowEntry;
  crew: MediaCrew['crew'];
};

export function toEpisodeStatsRows({
  episode,
  show,
  crew,
}: EpisodeStatsInput): ReadonlyArray<StatsRow> {
  const origin: PersonOrigin = { type: 'show', id: show.id };

  return [
    {
      key: 'aired',
      label: m.header_aired(),
      values: toDateOnNetworkValues({
        key: 'aired',
        date: episode.airDate,
        pattern: 'd MMMM yyyy HH:mm',
        network: show.network,
      }),
    },
    {
      key: 'runtime',
      label: m.header_runtime(),
      values: toRuntimeValues(toEpisodeRuntime({ episode, show })),
    },
    ...toCrewRows({ crew, origin }),
    ...toMediaMetaRows({ media: show, studios: [] }),
  ];
}
