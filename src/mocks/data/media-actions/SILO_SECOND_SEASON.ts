import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsMappedMock.ts';

const SEASON_TWO = assertDefined(ShowSiloSeasonsMappedMock.at(1));

// Silo's second season, of which the shows history holds no Play, though it holds one of its show.
export const SILO_SECOND_SEASON = {
  type: 'season',
  media: {
    id: SEASON_TWO.id,
    number: SEASON_TWO.number,
    episodes: SEASON_TWO.episodes,
  },
  show: {
    id: ShowSiloMappedMock.id,
    title: ShowSiloMappedMock.title,
    slug: ShowSiloMappedMock.slug,
  },
} satisfies WatchedStoreProps;
