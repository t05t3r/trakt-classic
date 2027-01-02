import { getToken, setToken } from '#lib/features/auth/token.ts';
import { createQueryClient } from '#lib/features/query/createQueryClient.ts';
import { isHydrated, setHydrated } from '#lib/utils/hydration/hydration.ts';
import { throwUncaught } from '#test/beds/errors/throwUncaught.ts';
import LayoutImagesHost from '#test/beds/hydration/LayoutImagesHost.svelte';
import { paragraphSnippet } from '#test/beds/text/paragraphSnippet.ts';
import { QueryClient } from '@tanstack/query-core';
import { render, screen, within } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import { load } from './+layout.ts';
import RootLayout from './+layout.svelte';

type LoadEvent = Parameters<typeof load>[0];

const page = paragraphSnippet('Page');

describe('load: root layout', () => {
  afterEach(() => setToken(null));

  it('should create the query client', () => {
    expect(load({ data: null } as LoadEvent)).toEqual({
      queryClient: expect.any(QueryClient),
    });
  });

  it('should leave the browser token to the app layout', () => {
    setToken({ value: 'access' });

    load({ data: null } as LoadEvent);

    expect(getToken().value).toBe('access');
  });
});

describe('component: root layout', () => {
  afterEach(() => setHydrated(false));

  it("should replace the app with the 500 error page, announced, once the app's own code throws", async () => {
    renderLayout();

    throwUncaught();

    const alert = await within(await screen.findByRole('main'))
      .findByRole('alert');
    expect(within(alert).getByRole('heading', { level: 1 }))
      .toHaveTextContent('Something went wrong');
    expect(within(alert).getByText('500')).toBeVisible();
    expect(within(alert).getByText('Try again in a moment.')).toBeVisible();
    expect(within(alert).getByRole('button', { name: 'Reload' })).toBeVisible();
    expect(within(alert).getByRole('link', { name: 'Go to dashboard' }))
      .toHaveAttribute('href', '/');
    expect(screen.queryByText('Page')).toBeNull();
  });

  it("should load the page anew from the crash page's dashboard link", async () => {
    renderLayout();

    throwUncaught();

    const link = await screen.findByRole('link', { name: 'Go to dashboard' });
    expect(link.closest('[data-sveltekit-reload]')).not.toBeNull();
  });

  it('should mark the app hydrated once its first render has mounted', async () => {
    expect(isHydrated()).toBe(false);

    renderLayout();

    expect(await screen.findByText('Page')).toBeInTheDocument();
    expect(isHydrated()).toBe(true);
  });

  it('should keep an image of its first render shown once it has mounted', async () => {
    renderLayoutImages();

    const image = await screen.findByAltText('Heretic');

    expect(isHydrated()).toBe(true);
    expect(lazyImageOf(image)).not.toHaveClass('is-pending');
  });

  it('should hide an image mounted after it has mounted', async () => {
    const { rerender } = renderLayoutImages();
    await screen.findByAltText('Heretic');

    await rerender({ late: true });

    expect(lazyImageOf(screen.getByAltText('Anticipated'))).toHaveClass(
      'is-pending',
    );
  });
});

function renderLayout() {
  return render(RootLayout, {
    props: { data: { queryClient: createQueryClient() }, children: page },
  });
}

function renderLayoutImages() {
  return render(LayoutImagesHost, {
    props: {
      layout: RootLayout,
      data: { queryClient: createQueryClient() },
      late: false,
    },
  });
}

function lazyImageOf(image: HTMLElement) {
  return image.closest('.trakt-lazy-image');
}
