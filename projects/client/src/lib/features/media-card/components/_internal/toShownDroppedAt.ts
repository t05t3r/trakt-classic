import type { MediaCard } from '$lib/features/media-card/toMediaCard.ts';
import { toKnownDate } from '$lib/utils/date/toKnownDate.ts';

// Only a show can be dropped, and only a date Trakt gave is shown.
export function toShownDroppedAt(
  type: MediaCard['media']['type'],
  droppedAt: Date | Nil,
): Date | undefined {
  return type === 'show' ? toKnownDate(droppedAt) : undefined;
}
