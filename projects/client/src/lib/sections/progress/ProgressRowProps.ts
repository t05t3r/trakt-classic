import type { ProgressListEntry } from '$lib/features/progress/ProgressReading.ts';

export type ProgressRowProps = {
  row: ProgressListEntry;
  isFaded?: boolean;
  droppedAt?: Date;
};
