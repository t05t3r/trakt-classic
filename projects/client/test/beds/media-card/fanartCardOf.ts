import { assertDefined } from '$lib/utils/assert/assertDefined.ts';

// The fanart card under an element; throws when the element holds none.
export function fanartCardOf(element: Element): HTMLElement {
  return assertDefined(
    element.querySelector<HTMLElement>('.trakt-fanart-card'),
    'No fanart card under the element',
  );
}
