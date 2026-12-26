import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type EpisodeCountsProps = {
  show: ShowEntry;
  episode: EpisodeEntry;
};
