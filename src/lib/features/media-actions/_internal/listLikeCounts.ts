import { createCountSteps } from '#lib/utils/store/createCountSteps.ts';

// Module state by a List's id, so every stat of one List shows the same count.
export const listLikeCounts = createCountSteps<number>();
