import { afterNavigate, beforeNavigate, replaceState } from '$app/navigation';
import { page } from '$app/state';
import type { ResolvedPathname } from '$app/types';
import AnchoredPopoverHost from '$test/beds/menus/AnchoredPopoverHost.svelte';
import MenuHost from '$test/beds/menus/MenuHost.svelte';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import PopoverHost from '$test/beds/menus/PopoverHost.svelte';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { fireNavigation } from '$test/beds/url/fireNavigation.ts';
import type { AfterNavigate, NavigationType } from '@sveltejs/kit';
import { render, screen, waitFor } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import NavigationProvider from './NavigationProvider.svelte';

const children = createRawSnippet(() => ({
  render: () => '<span>page content</span>',
}));

// page.url narrows its pathname to the app's paths, which a plain URL does not.
function stubPageUrl(pathname: ResolvedPathname, search: string) {
  const url = Object.assign(
    new URL(`${window.location.origin}${pathname}${search}`),
    { pathname },
  );
  const spy = vi.spyOn(page, 'url', 'get').mockReturnValue(url);
  onTestFinished(() => void spy.mockRestore());
}

function navigate(type: NavigationType) {
  render(NavigationProvider, { props: { children } });

  const [onNavigate] = vi.mocked(afterNavigate).mock.calls.at(0) ?? [];

  expect(onNavigate).toBeDefined();
  expect(() => onNavigate?.({ type } as AfterNavigate)).not.toThrow();
}

function expectAddressBar(path: string) {
  const [target, state] = vi.mocked(replaceState).mock.calls.at(0) ?? [];

  expect(replaceState).toHaveBeenCalledOnce();
  expect(target).toBe(page.url);
  expect(target).toHaveProperty('href', `${window.location.origin}${path}`);
  expect(state).toBe(page.state);
}

describe('component: NavigationProvider', () => {
  it('should put the redirect target in the address bar after a history step', () => {
    window.history.replaceState(null, '', '/dashboard');
    stubPageUrl('/', '?returnTo=%2Fdashboard');

    navigate('popstate');

    expectAddressBar('/?returnTo=%2Fdashboard');
  });

  it.each(
    [
      ['brackets', '/foo[x]', ''],
      ['parentheses', '/shows/(x)', ''],
      ['an empty segment', '/a//b', ''],
      ['a URL in the query', '/', '?u=http://x.y/z'],
      ['a leading double slash', '//foo', '?x=1'],
    ] as const,
  )(
    'should put a target with %s in the address bar unchanged',
    (_, pathname, search) => {
      window.history.replaceState(null, '', '/dashboard');
      stubPageUrl(pathname, search);

      navigate('popstate');

      expectAddressBar(`${pathname}${search}`);
    },
  );

  it('should leave the address bar alone when a history step lands where it points', () => {
    window.history.replaceState(null, '', '/?returnTo=%2Fdashboard');

    navigate('popstate');

    expect(replaceState).not.toHaveBeenCalled();
  });

  it('should leave the address bar alone after a navigation that is not a history step', () => {
    window.history.replaceState(null, '', '/dashboard');
    stubPageUrl('/', '?returnTo=%2Fdashboard');

    navigate('link');

    expect(replaceState).not.toHaveBeenCalled();
  });

  describe('before a navigation', () => {
    it('should close an open menu and focus its trigger', async () => {
      stubClientRects();
      render(NavigationProvider, { props: { children } });
      render(MenuHost, { props: { onSelect: vi.fn() } });
      const trigger = screen.getByRole('button', { name: 'Rank' });
      await openMenuFromKeyboard(trigger, 'Added Date');

      fireNavigation(beforeNavigate);

      await waitFor(() =>
        expect(screen.queryByRole('menu', { name: 'Sort by' })).toBeNull()
      );
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('should close an open popover and focus its trigger', async () => {
      stubClientRects();
      render(NavigationProvider, { props: { children } });
      render(PopoverHost);
      await openDialogByClick('Rate', 'Your rating');
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus()
      );

      fireNavigation(beforeNavigate);

      await waitFor(() =>
        expect(screen.queryByRole('dialog', { name: 'Your rating' }))
          .toBeNull()
      );
      const trigger = screen.getByRole('button', { name: 'Rate' });
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('should close an open anchored popover and focus its anchor', async () => {
      stubClientRects();
      render(NavigationProvider, { props: { children } });
      render(AnchoredPopoverHost);
      await openDialogByClick('Open', 'Your rating');
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus()
      );

      fireNavigation(beforeNavigate);

      await waitFor(() =>
        expect(screen.queryByRole('dialog', { name: 'Your rating' }))
          .toBeNull()
      );
      expect(screen.getByRole('button', { name: 'First anchor' }))
        .toHaveFocus();
    });
  });
});
