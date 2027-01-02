import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';

export type RecommendationsPageProps = {
  view: Extract<DiscoverView, { kind: 'recommendations' }>;
};
