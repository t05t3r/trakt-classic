import type { ListsType } from '$lib/requests/models/ListsType.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

export type ListsByType = Readonly<
  Record<
    ListsType,
    Readonly<{
      lists: ReadonlyArray<MediaListSummary>;
      // Unknown when the answer carries no page headers.
      count: number | undefined;
    }>
  >
>;
