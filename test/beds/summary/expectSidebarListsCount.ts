import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';

type ExpectSidebarListsCountProps = {
  // The title's `lists/all` request.
  allListsUrl: string;
  // The title's own path.
  path: string;
  // Renders the title's page at a width that shows the sidebar.
  renderPage: () => unknown;
};

export async function expectSidebarListsCount(
  { allListsUrl, path, renderPage }: ExpectSidebarListsCountProps,
): Promise<void> {
  servePaged({ url: allListsUrl, body: [LIST_RESPONSE], itemCount: 424 });
  renderPage();

  expect(await screen.findByRole('link', { name: '424 Lists' }))
    .toHaveAttribute('href', '#lists');
  // The sidebar's icon link, to every type, then the block's, to the type it shows.
  await waitFor(() =>
    expect(hrefsOf('See all lists')).toEqual([
      `${path}/lists/all`,
      `${path}/lists/official`,
    ])
  );
}
