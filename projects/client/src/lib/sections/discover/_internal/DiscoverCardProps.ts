import type { DiscoverCardData } from '$lib/features/discover/toDiscoverCard.ts';
import type { HideTarget } from '$lib/features/media-actions/stores/useHideRecommendation.ts';

export type DiscoverCardProps = {
  card: DiscoverCardData;
  isFaded: boolean;
  droppedAt?: Date;
  // A recommendation's card: its strip ends with the hide icon.
  hide?: HideTarget;
};
