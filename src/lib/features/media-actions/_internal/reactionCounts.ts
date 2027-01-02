import type { ReactionType } from '$lib/requests/models/ReactionType.ts';
import { createCountSteps } from '$lib/utils/store/createCountSteps.ts';

// Module state by a comment's id and a kind, so a comment drawn twice shows the same counts.
export const reactionCounts = createCountSteps<`${number}:${ReactionType}`>();
