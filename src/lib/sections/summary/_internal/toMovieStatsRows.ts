import * as m from '#lib/features/i18n/messages.ts';
import type { MediaCrew } from '#lib/requests/models/MediaCrew.ts';
import type { MediaStudio } from '#lib/requests/models/MediaStudio.ts';
import type { MovieEntry } from '#lib/requests/models/MovieEntry.ts';
import type { PersonOrigin } from '#lib/requests/models/PersonOrigin.ts';
import type { StatsRow } from '#lib/sections/summary/StatsRow.ts';
import { toCrewRows } from './toCrewRows.ts';
import { toDayValues } from './toDayValues.ts';
import { toMediaMetaRows } from './toMediaMetaRows.ts';
import { toRuntimeValues } from './toRuntimeValues.ts';

type MovieStatsInput = {
  movie: MovieEntry;
  crew: MediaCrew['crew'];
  studios: ReadonlyArray<MediaStudio>;
};

export function toMovieStatsRows({
  movie,
  crew,
  studios,
}: MovieStatsInput): ReadonlyArray<StatsRow> {
  const origin: PersonOrigin = { type: 'movie', id: movie.id };

  return [
    {
      key: 'released',
      label: m.header_released(),
      values: toDayValues('released', movie.releaseDate),
    },
    {
      key: 'runtime',
      label: m.header_runtime(),
      values: toRuntimeValues(movie.runtime),
    },
    ...toCrewRows({ crew, origin }),
    ...toMediaMetaRows({ media: movie, studios }),
  ];
}
