import { createCountSteps } from '$lib/utils/store/createCountSteps.ts';

// Module state by a comment's id, so a comment drawn twice shows the same figure.
export const replyCounts = createCountSteps<number>();
