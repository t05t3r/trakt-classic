import { pendingSpinnersOf } from '$test/beds/feedback/pendingSpinnersOf.ts';

// The first PendingSpinner under `scope` in document order, or null when none is drawn there.
export function pendingSpinnerOf(scope: Element): SVGElement | null {
  return pendingSpinnersOf(scope).at(0) ?? null;
}
