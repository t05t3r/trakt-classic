import type { ProgressCount } from '#lib/utils/media/isProgressComplete.ts';

export type WatchedShareStatProps = ProgressCount & {
  // The counts the share is of, in words.
  underCount: string;
};
