import { listLikeCounts } from './_internal/listLikeCounts.ts';

// The List like counts are module state, so a test setup clears them between specs.
export function resetListLikeCounts(): void {
  listLikeCounts.reset();
}
