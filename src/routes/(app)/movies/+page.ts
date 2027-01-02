import { discoverRedirectLoad } from '$lib/features/discover/discoverRedirectLoad.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = discoverRedirectLoad({
  type: 'movie',
  kind: 'trending',
});
