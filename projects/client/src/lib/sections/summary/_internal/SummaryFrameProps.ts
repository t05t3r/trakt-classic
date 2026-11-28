import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { NeighbourLinksProps } from '$lib/components/pagination/NeighbourLinksProps.ts';
import type { QuickActionsTarget } from '$lib/features/media-actions/components/QuickActionsProps.ts';
import type CastBlock from '$lib/features/summary/components/CastBlock.svelte';
import type ListsBlock from '$lib/features/summary/components/ListsBlock.svelte';
import type { EpisodeStats } from '$lib/requests/models/EpisodeStats.ts';
import type { MediaStats } from '$lib/requests/models/MediaStats.ts';
import type { InfoSection } from '$lib/sections/summary/InfoSection.ts';
import type { SeasonSwitcherProps } from '$lib/sections/summary/SeasonSwitcherProps.ts';
import type {
  ExternalLink,
  SummaryPoster,
} from '$lib/sections/summary/SummaryInfoProps.ts';
import type { SummaryRatingsProps } from '$lib/sections/summary/SummaryRatingsProps.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';
import type { ComponentProps } from 'svelte';
import type RelatedBlock from './RelatedBlock.svelte';
import type { SummaryCommentsProps } from './SummaryCommentsProps.ts';
import type { SummaryHeroProps } from './SummaryHeroProps.ts';
import type { SummaryOverviewProps } from './SummaryOverviewProps.ts';

export type AnchoredSection = InfoSection & { after: 'overview' | 'actors' };

export type SummaryFrameProps = {
  media: QuickActionsTarget;
  pageTitle: string;
  hero: Omit<SummaryHeroProps, 'poster' | 'ratings' | 'neighbours'>;
  neighbours?: NeighbourLinksProps;
  poster: Omit<SummaryPoster, 'ratingTarget'>;
  stats: EpisodeStats | MediaStats | Nil;
  ratings: Omit<SummaryRatingsProps, 'target' | 'stats'>;
  overview: Omit<SummaryOverviewProps, 'actions'>;
  progress?: SectionStatus<ProgressCount>;
  links: ReadonlyArray<ExternalLink>;
  switcher?: SeasonSwitcherProps;
  cast: ComponentProps<typeof CastBlock>['status'];
  lists: ComponentProps<typeof ListsBlock>['status'];
  related?: ComponentProps<typeof RelatedBlock>['status'];
  comments: Omit<SummaryCommentsProps, 'media' | 'progress'>;
  extra?: ReadonlyArray<AnchoredSection>;
};
