import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';

// The pending spinner in the toolbar under `scope`, or null while none shows; throws with no toolbar.
export function toolbarSpinnerOf(scope: ParentNode): SVGElement | null {
  return pendingSpinnerOf(
    assertDefined(
      scope.querySelector('.trakt-subnav-toolbar'),
      'No toolbar in scope',
    ),
  );
}
