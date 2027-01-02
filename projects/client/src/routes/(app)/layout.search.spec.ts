import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import AppLayoutHost from '$test/beds/component/AppLayoutHost.svelte';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import SearchReader from '$test/beds/search/SearchReader.svelte';
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import RootLayout from '../+layout.svelte';
import AppLayout from './+layout.svelte';

describe('component: app layout', () => {
  it('should share one search type and one Recent between the header and the page', async () => {
    stubClientRects();
    render(AppLayoutHost, {
      props: {
        root: RootLayout,
        app: AppLayout,
        queryClient: createQueryClient(),
        page: SearchReader,
      },
    });
    const reader = screen.getByRole('button', { name: /^Type / });
    // Opened before the page writes, since a later open would read Recent from the local storage.
    const panel = within(await openDialogByClick('Search', 'Search'));
    const typeTab = (name: string) => panel.getByRole('tab', { name });
    const recent = () => panel.queryByRole('group', { name: 'Recent' });

    expect(reader).toHaveTextContent('Type media, recent none');
    expect(typeTab('Shows & Movies')).toHaveAttribute('aria-selected', 'true');
    expect(recent()).not.toBeInTheDocument();

    // The open panel keeps the pointer off the page.
    await fireEvent.click(reader);

    expect(reader).toHaveTextContent('Type people, recent silo');
    expect(typeTab('People')).toHaveAttribute('aria-selected', 'true');
    expect(panel.getByRole('link', { name: 'silo in People' }))
      .toBeInTheDocument();

    await userEvent.click(typeTab('Shows'));
    await userEvent.click(
      panel.getByRole('button', { name: 'Remove silo in People from Recent' }),
    );

    expect(reader).toHaveTextContent('Type shows, recent none');
  });
});
