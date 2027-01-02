import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import type { Snippet } from 'svelte';

export type ListRowsFrameProps = {
  status: SectionStatus<ReadonlyArray<MediaListSummary>>;
  // Shown in the empty state's box while the status is empty.
  empty: string | Snippet;
  // The id of what describes the retry, where a heading names the rows.
  describedBy?: string;
  // Off when a state sits flush where the rows would; on when omitted.
  hasMargin?: boolean;
  // Above the rows, whatever their status.
  lead?: Snippet;
  // A list and its index among the rows.
  row: Snippet<[MediaListSummary, number]>;
};
