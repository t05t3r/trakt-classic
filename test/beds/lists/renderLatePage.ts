import { posterGridCells } from '#test/beds/media/posterGridCells.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { waitFor } from '@testing-library/svelte';
import type { JsonBodyType } from 'msw';
import { expect } from 'vitest';

type RenderLatePageParams<P> = {
  url: string;
  // One card each.
  body: ReadonlyArray<JsonBodyType>;
  renderPage: (params: { search: '?page=3'; follows: true }) => Promise<P>;
};

// Page 3 of 3, its cards drawn; every later read finds `body` the whole list, on one page.
export async function renderLatePage<P extends { container: HTMLElement }>(
  { url, body, renderPage }: RenderLatePageParams<P>,
): Promise<P> {
  servePaged({ url, body: [...body], page: 3, pageCount: 3, itemCount: 300 });
  const page = await renderPage({ search: '?page=3', follows: true });
  await waitFor(() =>
    expect(posterGridCells(page.container)).toHaveLength(body.length)
  );
  servePaged({ url, body: [...body] });

  return page;
}
