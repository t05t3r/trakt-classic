import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';

// Heretic, of which the movies history holds one Play.
export const HERETIC_MOVIE_PROPS = {
  type: 'movie',
  media: { id: HERETIC.id, title: 'Heretic' },
} satisfies WatchedStoreProps;
