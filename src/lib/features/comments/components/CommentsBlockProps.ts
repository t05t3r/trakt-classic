import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { SeeMoreLinkProps } from '$lib/components/headers/SeeMoreLinkProps.ts';
import type { QuickActionsTarget } from '$lib/features/media-actions/components/QuickActionsProps.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';

export type CommentsBlockProps = {
  // How many comments the title has in every language, empty at none.
  status: SectionStatus<number>;
  // Read once, so a new Target needs a new block: the caller keys it.
  target: TitleAddress;
  // The page's Target, keyed like `target`; its aired episodes are read as they change.
  media: QuickActionsTarget;
  // A show's or a season's progress, read as it changes, since it lands after the block.
  progress?: SectionStatus<ProgressCount>;
  // The link to the title's comments page, none until the title is known to have comments.
  allComments?: SeeMoreLinkProps;
};
