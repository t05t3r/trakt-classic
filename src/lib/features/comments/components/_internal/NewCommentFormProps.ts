import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';

export type NewCommentFormProps = {
  title: TitleAddress;
  // The Trakt id of what the comment is on.
  mediaId: number;
  // The read of the title's comments.
  siblings: SectionStatus<unknown>;
};
