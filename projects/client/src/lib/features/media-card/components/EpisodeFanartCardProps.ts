import type { FanartCardProps } from '$lib/components/media/FanartCardProps.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type EpisodeFanartCardProps = {
  show: ShowEntry;
  episode: EpisodeEntry;
  // Adds the runtime to the caption, after the air time: the show's when the episode has none.
  withRuntime?: boolean;
  // 'never' by default, as the show is known where the card sits.
  showLine?: FanartCardProps['showLine'];
};
