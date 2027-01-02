import { replyCounts } from './_internal/replyCounts.ts';

// The reply counts are module state, so a test setup clears them between specs.
export function resetReplyCounts(): void {
  replyCounts.reset();
}
