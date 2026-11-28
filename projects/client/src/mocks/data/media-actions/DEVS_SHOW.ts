import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';

// Devs, of which the shows history holds ten Plays of its eight episodes and one of a special.
export const DEVS_SHOW = {
  type: 'show',
  media: { id: DEVS.id, slug: 'devs', title: 'Devs', episode: { count: 8 } },
} satisfies WatchedStoreProps;
