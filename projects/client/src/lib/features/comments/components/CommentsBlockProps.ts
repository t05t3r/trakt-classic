import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { QuickActionsTarget } from '$lib/features/media-actions/components/QuickActionsProps.ts';
import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';

export type CommentsBlockProps = {
  // How many comments the title has in every language, empty at none.
  status: SectionStatus<number>;
  // Read once, so a new Target needs a new block: the caller keys it.
  target: DirectCommentTarget;
  // The page's Target, keyed like `target`; its aired episodes are read as they change.
  media: QuickActionsTarget;
  // A show's or a season's progress, read as it changes, since it lands after the block.
  progress?: SectionStatus<ProgressCount>;
};
