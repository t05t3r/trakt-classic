import { afterNavigate, beforeNavigate, goto, onNavigate } from '$app/navigation';
import { page } from '$app/state';
import type { ResolvedPathname } from '$app/types';
import AnchoredPopoverHost from '#test/beds/menus/AnchoredPopoverHost.svelte';
import MenuHost from '#test/beds/menus/MenuHost.svelte';
import { openDialogByClick } from '#test/beds/menus/openDialogByClick.ts';
import { openMenuFromKeyboard } from '#test/beds/menus/openMenuFromKeyboard.ts';
import PopoverHost from '#test/beds/menus/PopoverHost.svelte';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { fireNavigation } from '#test/beds/url/fireNavigation.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { type Component, createRawSnippet, tick } from 'svelte';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import NavigationProvider from './NavigationProvider.svelte';

const children = createRawSnippet(() => ({
  render: () => '<span>page content</span>',
}));

const loadingBar = () => document.querySelector('.trakt-loading-bar');

const IN_PLACE_WRITE = {
  from: '/users/me/progress?page=3',
  to: '/users/me/progress?hide=dropped',
};

// page.url narrows its pathname to the app's paths, which a plain URL does not.
function stubPageUrl(pathname: ResolvedPathname, search: string) {
  const url = Object.assign(new URL(`${window.location.origin}${pathname}${search}`), { pathname });
  const spy = vi.spyOn(page, 'url', 'get').mockReturnValue(url);
  onTestFinished(() => void spy.mockRestore());
}

// Gives the entry's state from before, since a replace puts its own in `page.state`.
function navigate(type: 'link' | 'popstate') {
  const { state } = page;
  render(NavigationProvider, { props: { children } });
  fireNavigation(afterNavigate, { type });
  return state;
}

function navigateOverScroll(type: 'goto' | 'popstate') {
  render(NavigationProvider, { props: { children } });
  fireNavigation(onNavigate, {
    type,
    to: '/movies/watched/weekly',
    scroll: { x: 0, y: 700 },
  });
}

function expectAddressBar(path: string, entryState: App.PageState) {
  expect(goto).toHaveBeenCalledExactlyOnceWith(`${window.location.origin}${path}`, {
    shallow: true,
    replace: true,
    state: entryState,
  });
}

async function openRankMenu() {
  stubClientRects();
  render(NavigationProvider, { props: { children } });
  render(MenuHost, { props: { onSelect: vi.fn() } });
  const trigger = screen.getByRole('button', { name: 'Rank' });
  await openMenuFromKeyboard(trigger, 'Added Date');
  return trigger;
}

async function openRatingPopover(Host: Component, opener: string) {
  stubClientRects();
  render(NavigationProvider, { props: { children } });
  render(Host);
  await openDialogByClick(opener, 'Your rating');
  const rating = screen.getByRole('button', { name: 'Weak' });
  await waitFor(() => expect(rating).toHaveFocus());
  return rating;
}

async function navigateFromPopover(Host: Component, opener: string) {
  await openRatingPopover(Host, opener);

  fireNavigation(beforeNavigate);

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Your rating' })).toBeNull());
}

describe('component: NavigationProvider', () => {
  it('should put the redirect target in the address bar after a history step', () => {
    openAt('/dashboard');
    stubPageUrl('/', '?returnTo=%2Fdashboard');

    const state = navigate('popstate');

    expectAddressBar('/?returnTo=%2Fdashboard', state);
  });

  it.each([
    ['brackets', '/foo[x]', ''],
    ['parentheses', '/shows/(x)', ''],
    ['an empty segment', '/a//b', ''],
    ['a URL in the query', '/', '?u=http://x.y/z'],
    ['a leading double slash', '//foo', '?x=1'],
  ] as const)('should put a target with %s in the address bar unchanged', (_, pathname, search) => {
    openAt('/dashboard');
    stubPageUrl(pathname, search);

    const state = navigate('popstate');

    expectAddressBar(`${pathname}${search}`, state);
  });

  it('should leave the address bar alone when a history step lands where it points', () => {
    openAt('/?returnTo=%2Fdashboard');

    navigate('popstate');

    expect(goto).not.toHaveBeenCalled();
  });

  it('should leave the address bar alone after a navigation that is not a history step', () => {
    openAt('/dashboard');
    stubPageUrl('/', '?returnTo=%2Fdashboard');

    navigate('link');

    expect(goto).not.toHaveBeenCalled();
  });

  it('should restore the saved scroll on a history step', () => {
    navigateOverScroll('popstate');

    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 700);
  });

  it('should leave the scroll alone on a navigation that is not a history step', () => {
    navigateOverScroll('goto');

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it.each(['link', 'goto', 'popstate'] as const)(
    'should draw the loading bar, hidden from a screen reader, until a %s navigation lands',
    async (type) => {
      render(NavigationProvider, { props: { children } });
      expect(loadingBar()).not.toBeInTheDocument();

      const navigation = startNavigation(type, '/movies/heretic-2024');
      await tick();
      expect(loadingBar()).toHaveAttribute('aria-hidden', 'true');

      navigation.land();
      await tick();
      expect(loadingBar()).not.toBeInTheDocument();
    },
  );

  describe('before a navigation', () => {
    it.each([
      { name: 'a goto with no target' },
      {
        name: 'a goto to another pathname',
        from: '/users/me/progress',
        to: '/users/me/history',
      },
      {
        name: 'a history step on one pathname',
        type: 'popstate',
        from: '/users/me/progress?hide=dropped',
        to: '/users/me/progress',
      },
      {
        name: 'a link on one pathname',
        type: 'link',
        from: '/users/me/progress',
        to: '/users/me/progress?page=2',
      },
    ] as const)(
      'should close an open menu and focus its trigger on $name',
      async ({ name: _, ...navigation }) => {
        const trigger = await openRankMenu();

        fireNavigation(beforeNavigate, navigation);

        await waitFor(() => expect(screen.queryByRole('menu', { name: 'Sort by' })).toBeNull());
        expect(trigger).toHaveFocus();
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
      },
    );

    it('should leave an open menu and its focus alone on a goto that keeps the pathname', async () => {
      await openRankMenu();
      const item = screen.getByRole('menuitem', { name: 'Added Date' });

      fireNavigation(beforeNavigate, IN_PLACE_WRITE);
      await waitNegativeClaim();

      expect(screen.getByRole('menu', { name: 'Sort by' })).toBeInTheDocument();
      expect(item).toHaveFocus();
    });

    it.each([
      { name: 'popover', Host: PopoverHost, opener: 'Rate' },
      { name: 'anchored popover', Host: AnchoredPopoverHost, opener: 'Open' },
    ])(
      'should leave an open $name and its focus alone on a goto that keeps the pathname',
      async ({ Host, opener }) => {
        const rating = await openRatingPopover(Host, opener);

        fireNavigation(beforeNavigate, IN_PLACE_WRITE);
        await waitNegativeClaim();

        expect(screen.getByRole('dialog', { name: 'Your rating' })).toBeInTheDocument();
        expect(rating).toHaveFocus();
      },
    );

    it('should close an open popover and focus its trigger', async () => {
      await navigateFromPopover(PopoverHost, 'Rate');

      const trigger = screen.getByRole('button', { name: 'Rate' });
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('should close an open anchored popover and focus its anchor', async () => {
      await navigateFromPopover(AnchoredPopoverHost, 'Open');

      expect(screen.getByRole('button', { name: 'First anchor' })).toHaveFocus();
    });
  });
});
