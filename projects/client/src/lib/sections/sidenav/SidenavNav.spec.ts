import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { lastScroll } from '$test/beds/layout/lastScroll.ts';
import { stubRowLayout } from '$test/beds/layout/stubRowLayout.ts';
import { nextFrame } from '$test/beds/promise/nextFrame.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { render, screen, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import SidenavNav from './SidenavNav.svelte';
import type { SidenavNavItem } from './SidenavNavProps.ts';

const ITEMS: ReadonlyArray<SidenavNavItem> = [
  { label: 'Trending', href: '/shows/trending', selected: false },
  { label: 'Popular', href: '/shows/popular', selected: true },
  { label: 'Seasons', href: '/shows/silo#seasons', selected: false },
];

const STRIP_LAYOUT = { itemWidth: 40, viewWidth: 100 };

function group() {
  return screen.getByRole('navigation', { name: 'Trakt' });
}

function toggle() {
  return within(group()).getByRole('button', { name: 'Trakt' });
}

const rowOf = (control: HTMLElement) =>
  assertDefined(
    control.closest<HTMLElement>('.sidenav-nav-row'),
    'No row holds the control',
  );

const action = createRawSnippet((item: () => SidenavNavItem) => ({
  render: () => `<button>Remove ${item().label}</button>`,
}));

const days = (selected: number): ReadonlyArray<SidenavNavItem> =>
  Array.from({ length: 10 }, (_, index) => ({
    label: `Day ${index + 1}`,
    href: `/calendars/my/shows/2026-07-${String(index + 1).padStart(2, '0')}`,
    selected: index + 1 === selected,
  }));

describe('component: SidenavNav', () => {
  it('should name the group by its heading', () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    expect(within(group()).getByRole('heading', { level: 3 }))
      .toHaveTextContent('Trakt');
  });

  it('should link each item under its label, in order, an in-page anchor included', () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    const links = within(group()).getAllByRole('link');
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Trending',
      'Popular',
      'Seasons',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/shows/trending',
      '/shows/popular',
      '/shows/silo#seasons',
    ]);
  });

  it('should mark the selected item alone as the current page', () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    const links = within(group()).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([
      null,
      'page',
      null,
    ]);
  });

  it("should read an item's detail after its label, apart from it", () => {
    render(SidenavNav, {
      props: {
        label: 'Trakt',
        items: [
          { label: 'silo', detail: 'in People', href: '/', selected: false },
          { label: 'devs', href: '/shows/devs', selected: false },
        ],
      },
    });

    const [detailed, bare] = within(group()).getAllByRole('link');
    expect(detailed).toHaveAccessibleName('silo in People');
    expect(detailed?.querySelector('.sidenav-nav-detail'))
      .toHaveTextContent(/^in People$/);
    expect(bare).toHaveAccessibleName('devs');
    expect(bare?.querySelector('.sidenav-nav-detail')).toBeNull();
  });

  it('should replace the history entry only for an item that asks for it', () => {
    render(SidenavNav, {
      props: {
        label: 'Trakt',
        items: [
          { label: 'silo', href: '/', selected: false, replaceState: true },
          {
            label: 'devs',
            href: '/shows/devs',
            selected: false,
            replaceState: false,
          },
          { label: 'lost', href: '/shows/lost', selected: false },
        ],
      },
    });

    expect(
      within(group()).getAllByRole('link')
        .map((link) => link.getAttribute('data-sveltekit-replacestate')),
    ).toEqual(['', null, null]);
  });

  it("should put each item's action in its row, after its link", () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS, action } });

    const rows = within(group()).getAllByRole('link').map(rowOf);
    expect(
      rows.map((row) =>
        [...row.children].map((child) => child.textContent?.trim())
      ),
    ).toEqual([
      ['Trending', 'Remove Trending'],
      ['Popular', 'Remove Popular'],
      ['Seasons', 'Remove Seasons'],
    ]);
  });

  it('should hold the link alone in each row without an action', () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    const links = within(group()).getAllByRole('link');
    expect(links.map((link) => [...rowOf(link).children]))
      .toEqual(links.map((link) => [link]));
  });

  it('should show the links under an expanded toggle', () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(within(group()).getAllByRole('link')).toHaveLength(3);
  });

  it('should hide the links when the toggle collapses the group', async () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    await userEvent.click(toggle());

    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(within(group()).queryAllByRole('link')).toHaveLength(0);
  });

  it('should show the links again when the toggle expands the group', async () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });

    await userEvent.click(toggle());
    await userEvent.click(toggle());

    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(within(group()).getAllByRole('link')).toHaveLength(3);
  });

  it('should point its chevron down only while the group is expanded', async () => {
    render(SidenavNav, { props: { label: 'Trakt', items: ITEMS } });
    const chevron = toggle().querySelector('svg');

    expect(chevron).toHaveClass(
      'tabler-icon-chevron-up',
      'trakt-icon-expander',
    );
    // The expander turns the glyph down under the selector this matches.
    expect(chevron?.closest("[aria-expanded='true']")).toBe(toggle());

    await userEvent.click(toggle());

    expect(chevron?.closest("[aria-expanded='true']")).toBeNull();
  });

  it('should scroll the strip to bring the selected link into view', async () => {
    const scrollTo = stubRowLayout(STRIP_LAYOUT);
    render(SidenavNav, { props: { label: 'Calendar', items: days(8) } });
    await nextFrame();

    const strip = screen.getByRole('navigation', { name: 'Calendar' });
    const selected = within(strip).getByRole('link', { current: 'page' });
    expect(
      lastScroll({ scrollTo, item: rowOf(selected), ...STRIP_LAYOUT }),
    ).toEqual({
      scrolledParent: true,
      inView: true,
    });
    expect(rowOf(selected).parentElement).toBe(strip);
  });

  it('should scroll the strip to the selected link once it moves to the front', async () => {
    const scrollTo = stubRowLayout(STRIP_LAYOUT);
    const { rerender } = render(SidenavNav, {
      props: { label: 'Calendar', items: days(1) },
    });
    await rerender({ items: days(8) });
    await nextFrame();

    await rerender({
      items: days(8).toSorted((a, b) =>
        Number(b.selected) - Number(a.selected)
      ),
    });
    await nextFrame();

    const selected = screen.getByRole('link', { current: 'page' });
    expect(
      lastScroll({ scrollTo, item: rowOf(selected), ...STRIP_LAYOUT }),
    ).toEqual({ scrolledParent: true, inView: true });
  });

  it('should leave a strip scrolled by hand while the selected link keeps its place', async () => {
    const scrollTo = stubRowLayout(STRIP_LAYOUT);
    const { rerender } = render(SidenavNav, {
      props: { label: 'Calendar', items: days(8) },
    });
    await nextFrame();
    screen.getByRole('navigation', { name: 'Calendar' }).scrollLeft = 0;
    scrollTo.mockClear();

    await rerender({
      items: days(8).map((item) => ({ ...item, detail: 'today' })),
    });
    await waitNegativeClaim();

    expect(scrollTo).not.toHaveBeenCalled();
  });
});
