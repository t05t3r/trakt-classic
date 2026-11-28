import type { WatchedStoreProps } from '$lib/features/media-actions/stores/useWatched.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';

// Silo, of which the shows history holds one Play.
export const SILO_SHOW_PROPS = {
  type: 'show',
  media: { id: SILO.id, slug: 'silo', title: 'Silo', episode: { count: 17 } },
} satisfies WatchedStoreProps;
