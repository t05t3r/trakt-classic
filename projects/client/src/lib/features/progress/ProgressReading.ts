import type { MediaCard } from '$lib/features/media-card/toMediaCard.ts';
import type {
  CardedEntry,
  PagedReading,
} from '$lib/features/paging/stores/usePagedItems.ts';
import type { ProgressStats } from '$lib/features/progress/sumProgressStats.ts';
import type { WatchedShowProgress } from '$lib/requests/queries/sync/watchedShowsProgressQuery.ts';

export type ProgressListEntry =
  & WatchedShowProgress
  & Readonly<{
    hiddenAt?: Date;
    // Built from a List's item, since the served progress lacks the show.
    isAdded?: true;
  }>;

export type CardedProgressEntry = CardedEntry<
  ProgressListEntry,
  MediaCard<'show'>
>;

export type ProgressReading =
  & PagedReading<ProgressListEntry, MediaCard<'show'>>
  & Readonly<{
    // Undefined while the rows load; null once their read failed.
    stats: ProgressStats | null | undefined;
  }>;
