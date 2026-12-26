import type { Pathname } from '$app/types';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { NeighbourLinksProps } from '$lib/components/pagination/NeighbourLinksProps.ts';
import type { CommentsBlockProps } from '$lib/features/comments/components/CommentsBlockProps.ts';
import type { QuickActionsTarget } from '$lib/features/media-actions/components/QuickActionsProps.ts';
import type CastBlock from '$lib/features/summary/components/CastBlock.svelte';
import type ListsBlock from '$lib/features/summary/components/ListsBlock.svelte';
import type { EpisodeStats } from '$lib/requests/models/EpisodeStats.ts';
import type { MediaStats } from '$lib/requests/models/MediaStats.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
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
import type { SummaryHeroProps } from './SummaryHeroProps.ts';
import type { SummaryOverviewProps } from './SummaryOverviewProps.ts';

// What a title's pages share above and beside their content.
export type SummaryHead = Pick<
  SummaryFrameProps,
  'media' | 'pageTitle' | 'hero' | 'poster' | 'links'
>;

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
  lists: Omit<ComponentProps<typeof ListsBlock>, 'target' | 'urlOf'> & {
    // The title lists page of a type.
    urlOf: (type: TitleListsType) => Pathname;
    // How many lists of any type hold the title, unknown until read.
    count: number | undefined;
  };
  related?: ComponentProps<typeof RelatedBlock>['status'];
  comments: Omit<CommentsBlockProps, 'media' | 'progress'>;
  extra?: ReadonlyArray<AnchoredSection>;
};
