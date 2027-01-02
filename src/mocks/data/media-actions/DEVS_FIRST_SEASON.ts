import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { DEVS_SEASON_ACTIONS_TARGET } from '$mocks/data/media-actions/DEVS_SEASON_ACTIONS_TARGET.ts';

const { id, number, episodes, show } = DEVS_SEASON_ACTIONS_TARGET;

// Devs' first season, of which the shows history holds ten Plays of its eight aired episodes.
export const DEVS_FIRST_SEASON = {
  type: 'season',
  media: { id, number, episodes },
  show: { id: show.id, title: show.title, slug: show.slug },
} satisfies WatchedStoreProps;
