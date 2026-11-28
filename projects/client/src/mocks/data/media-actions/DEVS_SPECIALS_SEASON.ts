import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { DEVS_SEASON_ACTIONS_TARGET } from '$mocks/data/media-actions/DEVS_SEASON_ACTIONS_TARGET.ts';

const { show } = DEVS_SEASON_ACTIONS_TARGET;

// Devs' specials, of which the shows history holds one Play.
export const DEVS_SPECIALS_SEASON = {
  type: 'season',
  media: { id: 1000, number: 0, episodes: { count: 1, aired: 1 } },
  show: { id: show.id, title: show.title, slug: show.slug },
} satisfies WatchedStoreProps;
