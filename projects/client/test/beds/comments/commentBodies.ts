import { screen, within } from '@testing-library/svelte';

// The bodies of the comments `commentResponse` built, in order.
export function commentBodies(
  scope?: HTMLElement,
): ReadonlyArray<string | null> {
  const queries = scope ? within(scope) : screen;
  return queries.queryAllByText(/^Comment \d+$/).map((body) =>
    body.textContent
  );
}
