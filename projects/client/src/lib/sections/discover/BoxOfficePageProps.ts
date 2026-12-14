import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';

export type BoxOfficePageProps = {
  view: Extract<DiscoverView, { kind: 'boxoffice' }>;
};
