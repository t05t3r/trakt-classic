import { reactionCounts } from './_internal/reactionCounts.ts';

// The reaction counts are module state, so a test setup clears them between specs.
export function resetReactionCounts(): void {
  reactionCounts.reset();
}
