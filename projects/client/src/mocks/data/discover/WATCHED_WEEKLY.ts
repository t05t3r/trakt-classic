import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';

export const WATCHED_WEEKLY = {
  type: 'movie',
  kind: 'watched',
  period: 'weekly',
} satisfies DiscoverView;
