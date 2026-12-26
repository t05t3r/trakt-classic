import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { screen, within } from '@testing-library/svelte';
import { expect } from 'vitest';

type ExpectAllCommentsLinksProps = {
  // The links' name, which carries the title's comment count.
  name: string;
  // The title's own path.
  path: string;
};

// On a title's page at a width that shows the sidebar.
export async function expectAllCommentsLinks(
  { name, path }: ExpectAllCommentsLinksProps,
): Promise<void> {
  const href = `${path}/comments`;
  const block = await screen.findByRole('region', { name: 'Comments' });

  expect(await within(block).findByRole('link', { name }))
    .toHaveAttribute('href', href);
  // The other is the sidebar's.
  expect(hrefsOf(name)).toEqual([href, href]);
}
