import { DEFAULT_DISCOVER_PERIOD } from '$lib/features/discover/DEFAULT_DISCOVER_PERIOD.ts';
import { discoverRedirectLoad } from '$lib/features/discover/discoverRedirectLoad.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = discoverRedirectLoad({
  type: 'movie',
  kind: 'favorited',
  period: DEFAULT_DISCOVER_PERIOD,
});
