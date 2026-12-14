import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { PrevNextNavProps } from '$lib/components/pagination/PrevNextNavProps.ts';
import type { WatchedFilterMenuProps } from '$lib/features/filters/WatchedFilterMenuProps.ts';
import type { PageMeta } from '$lib/requests/models/Paginatable.ts';
import type {
  DiscoverPeriod,
  DiscoverView,
} from '$lib/requests/models/DiscoverPeriod.ts';
import type { DiscoverCardProps } from './_internal/DiscoverCardProps.ts';

export type DiscoverListPageProps = {
  // Names the h1's type, the nav's selected link, the title and the description.
  view: DiscoverView;
  // The read's meta, which a trending list's description counts.
  meta?: PageMeta;
  status: SectionStatus<ReadonlyArray<DiscoverCardProps>>;
  // The empty box's text, which each composer words for its own list.
  emptyText: string;
  // The carets and the grid's trailing cell; a list with no pages omits them.
  steps?: PrevNextNavProps;
  eye: Pick<WatchedFilterMenuProps, 'value' | 'onValueChange'>;
  // Shows the period menu on a list with a period; its value is the view's.
  onPeriodChange?: (period: DiscoverPeriod) => void;
};
