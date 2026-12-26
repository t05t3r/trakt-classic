import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';
import type { TitleSubPageFrame } from './TitleSubPageProps.ts';

export type TitleCommentsProps = TitleSubPageFrame & {
  // Read once, so a new title needs a new instance: the frame keys it.
  address: TitleAddress;
  // How many comments the title has in every language, empty at none.
  total: SectionStatus<number>;
  // A show's or a season's progress, read as it changes.
  progress: SectionStatus<ProgressCount> | undefined;
};
