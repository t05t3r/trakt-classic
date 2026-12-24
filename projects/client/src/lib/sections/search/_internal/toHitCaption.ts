import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { toHumanMinutes } from '$lib/utils/formatting/date/toHumanMinutes.ts';
import { countText } from '$lib/utils/formatting/number/countText.ts';

// A missing figure is NaN, which no comparison passes.
export function toHitCaption(hit: MediaSearchHit): string | undefined {
  if (hit.type === 'movie') {
    const { runtime } = hit.movie;
    return runtime > 0 ? toHumanMinutes(runtime) : undefined;
  }

  const { count } = hit.show.episode;
  return count > 0 ? countText.of({ count, unit: 'episodes' }) : undefined;
}
