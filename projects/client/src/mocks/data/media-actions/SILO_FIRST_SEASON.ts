import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsMappedMock.ts';

const SEASON_ONE = assertDefined(ShowSiloSeasonsMappedMock.at(0));

// Silo's first season, of which the shows history holds one Play.
export const SILO_FIRST_SEASON = {
  type: 'season',
  media: {
    id: SEASON_ONE.id,
    number: SEASON_ONE.number,
    episodes: SEASON_ONE.episodes,
  },
  show: {
    id: ShowSiloMappedMock.id,
    title: ShowSiloMappedMock.title,
    slug: ShowSiloMappedMock.slug,
  },
} satisfies WatchedStoreProps;
