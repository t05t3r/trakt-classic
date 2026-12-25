import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { expectDirectionalIcon } from '$test/beds/direction/expectDirectionalIcon.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import Sidenav from './Sidenav.svelte';
import type { SidenavProps } from './SidenavProps.ts';

const PREV = {
  href: '/shows/trending?page=1',
  label: 'Previous page',
} as const;
const NEXT = { href: '/shows/trending?page=3', label: 'Next page' } as const;
// Page 1 of a paged list: the side is there, with no link.
const FIRST_PAGE_PREV = { href: null, label: 'Previous page' } as const;

const eye = { states: {}, onChange: NOOP_FN };

const description = createRawSnippet(() => ({
  render: () => '<span><b>11,629</b> people watching</span>',
}));

const controls = createRawSnippet(() => ({
  render: () => '<button>Period</button>',
}));

const titleMenu = createRawSnippet(() => ({
  render: () => '<button>Type: People</button>',
}));

const nav = createRawSnippet(() => ({
  render: () => '<nav>Trakt</nav>',
}));

function renderSidenav(overrides: Partial<SidenavProps> = {}) {
  return renderComponent(Sidenav, {
    props: {
      title: 'Shows',
      collapse: { expanded: true, onToggle: NOOP_FN },
      ...overrides,
    },
  });
}

// Svelte's block anchors are comments and empty texts, which render nothing.
const isAnchor = (node: Node) =>
  node.nodeType === Node.COMMENT_NODE ||
  (node.nodeType === Node.TEXT_NODE && node.textContent === '');

const pastAnchors = (
  node: Node | null,
  step: (node: Node) => Node | null,
): Node | null => node && isAnchor(node) ? pastAnchors(step(node), step) : node;

const stepOf = (container: HTMLElement, rel: 'prev' | 'next') =>
  assertDefined(
    container.querySelector(`.sidenav-page-step[data-rel='${rel}']`),
    `No ${rel} step`,
  );

describe('component: Sidenav', () => {
  it('should link each caret under its label, as the previous and next page', () => {
    renderSidenav({ prev: PREV, next: NEXT });

    const prev = screen.getByRole('link', { name: 'Previous page' });
    const next = screen.getByRole('link', { name: 'Next page' });
    expect(prev).toHaveAttribute('href', PREV.href);
    expect(prev).toHaveAttribute('rel', 'prev');
    expect(next).toHaveAttribute('href', NEXT.href);
    expect(next).toHaveAttribute('rel', 'next');
  });

  it.each([PREV.label, NEXT.label])(
    'should hint the %s caret with its label',
    async (label) => {
      stubClientRects();
      renderSidenav({ prev: PREV, next: NEXT });
      const caret = screen.getByRole('link', { name: label });

      await userEvent.hover(caret);

      await waitFor(() => expect(caret).toHaveAccessibleDescription(label));
    },
  );

  it('should place the carets beside the title, not in it', () => {
    renderSidenav({ prev: PREV, next: NEXT });

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).not.toContainElement(
      screen.getByRole('link', { name: 'Previous page' }),
    );
    expect(heading).not.toContainElement(
      screen.getByRole('link', { name: 'Next page' }),
    );
    expect(follows(heading, screen.getByRole('link', { name: 'Next page' })))
      .toBe(true);
  });

  it.each([['a previous link', PREV], ['no link', FIRST_PAGE_PREV]] as const)(
    'should put no text between either caret and the title, so no space shifts the title or widens a gap, for %s',
    (_, prev) => {
      const { container } = renderSidenav({ prev, next: NEXT });

      const heading = screen.getByRole('heading', { level: 1 });

      expect(pastAnchors(heading.previousSibling, (n) => n.previousSibling))
        .toBe(stepOf(container, 'prev'));
      expect(pastAnchors(heading.nextSibling, (n) => n.nextSibling))
        .toBe(stepOf(container, 'next'));
    },
  );

  it('should put nothing before the title and no text between it and the next caret, with no previous page', () => {
    const { container } = renderSidenav({ next: NEXT });

    const heading = screen.getByRole('heading', { level: 1 });

    expect(pastAnchors(heading.previousSibling, (n) => n.previousSibling))
      .toBeNull();
    expect(pastAnchors(heading.nextSibling, (n) => n.nextSibling))
      .toBe(stepOf(container, 'next'));
  });

  it('should mark the carets as directional and hide them from assistive technology', () => {
    const { container } = renderSidenav({ prev: PREV, next: NEXT });

    const [prev, next] = container.querySelectorAll('a svg');
    expect(prev).toHaveClass('tabler-icon-caret-left-filled');
    expect(next).toHaveClass('tabler-icon-caret-right-filled');
    [prev, next].forEach(expectDirectionalIcon);
  });

  it("should box each caret's svg half as wide as tall, centred on its ink", () => {
    const { container } = renderSidenav({ prev: PREV, next: NEXT });

    const [prev, next] = container.querySelectorAll('a svg');
    expect(prev).toHaveAttribute('viewBox', '5 0 12 24');
    expect(next).toHaveAttribute('viewBox', '7 0 12 24');
  });

  it('should render no caret for a side without a link', () => {
    renderSidenav({
      prev: { href: null, label: 'Previous page' },
      next: NEXT,
    });

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link')).toHaveAccessibleName('Next page');
  });

  it("should hold the previous caret's place, empty and hidden, on page 1 of a paged list", () => {
    renderSidenav({ prev: FIRST_PAGE_PREV, next: NEXT });

    const place = screen.getByRole('heading', { level: 1 })
      .previousElementSibling;
    expect(place).toHaveClass('sidenav-page-step');
    expect(place).toHaveAttribute('data-rel', 'prev');
    expect(place).toHaveAttribute('aria-hidden', 'true');
    expect(place).toBeEmptyDOMElement();
  });

  it('should hold no place for the previous caret on a page with no carets', () => {
    const { container } = renderSidenav();

    expect(
      screen.getByRole('heading', { level: 1 }).previousElementSibling,
    ).toBeNull();
    expect(container.querySelector('.sidenav-page-step')).toBeNull();
  });

  it('should name the title heading by its text alone', () => {
    renderSidenav({ prev: PREV, next: NEXT, eye, controls, loading: true });

    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveAccessibleName('Shows');
  });

  it('should render the eye beside the title, not in it', () => {
    renderSidenav({ eye });

    const filters = screen.getByRole('button', { name: 'Fade or hide' });
    expect(screen.getByRole('heading', { level: 1 }))
      .not.toContainElement(filters);
  });

  it('should render the controls after the title and before the eye, not in the title', () => {
    renderSidenav({ eye, controls });

    const heading = screen.getByRole('heading', { level: 1 });
    const period = screen.getByRole('button', { name: 'Period' });
    const filters = screen.getByRole('button', { name: 'Fade or hide' });
    expect(heading).not.toContainElement(period);
    expect(follows(heading, period)).toBe(true);
    expect(follows(period, filters)).toBe(true);
  });

  it('should render the controls alone beside the title without an eye', () => {
    renderSidenav({ controls });

    const period = screen.getByRole('button', { name: 'Period' });
    expect(screen.getByRole('heading', { level: 1 }))
      .not.toContainElement(period);
    expect(screen.queryByRole('button', { name: 'Fade or hide' })).toBeNull();
  });

  it('should show the spinner after the next caret, in its step but outside its link, while loading', () => {
    const { container } = renderSidenav({ next: NEXT, loading: true });

    const link = screen.getByRole('link', { name: 'Next page' });
    const spinner = assertDefined(pendingSpinnerOf(container), 'No spinner');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(link).not.toContainElement(spinner);
    expect(follows(link, spinner)).toBe(true);
    expect(link.closest('.sidenav-page-step')).toContainElement(spinner);
  });

  it('should show the spinner after the title, while loading with no next caret', () => {
    const { container } = renderSidenav({
      prev: PREV,
      next: { href: null, label: 'Next page' },
      loading: true,
    });

    const heading = screen.getByRole('heading', { level: 1 });
    const spinner = assertDefined(pendingSpinnerOf(container), 'No spinner');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(heading).not.toContainElement(spinner);
    expect(follows(heading, spinner)).toBe(true);
    expect(spinner.closest('.sidenav-page-step')).toBeNull();
  });

  it('should show no spinner once loaded', () => {
    const { container } = renderSidenav({ loading: false });

    expect(pendingSpinnerOf(container)).toBeNull();
  });

  it('should name the description heading by its text alone, the tab beside it', () => {
    renderSidenav({ description });

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveAccessibleName('11,629 people watching');
    expect(heading).not.toContainElement(
      screen.getByRole('button', { name: 'Toggle sidebar' }),
    );
  });

  it('should render no description heading without a description, keeping the tab', () => {
    renderSidenav();

    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
    expect(screen.getByRole('button', { name: 'Toggle sidebar' }))
      .toBeInTheDocument();
  });

  it('should hand the tab its state', () => {
    renderSidenav({ collapse: { expanded: false, onToggle: NOOP_FN } });

    expect(screen.getByRole('button', { name: 'Toggle sidebar' }))
      .toHaveAttribute('aria-expanded', 'false');
  });

  it('should render the nav after the description', () => {
    renderSidenav({ description, nav });

    expect(
      follows(
        screen.getByRole('heading', { level: 2 }),
        screen.getByRole('navigation'),
      ),
    ).toBe(true);
  });

  it('should not mark itself collapsed while expanded', () => {
    const { container } = renderSidenav({
      collapse: { expanded: true, onToggle: NOOP_FN },
    });

    expect(container.querySelector('.trakt-sidenav'))
      .not.toHaveClass('is-collapsed');
  });

  it('should mark itself collapsed while not expanded', () => {
    const { container } = renderSidenav({
      collapse: { expanded: false, onToggle: NOOP_FN },
    });

    expect(container.querySelector('.trakt-sidenav'))
      .toHaveClass('is-collapsed');
  });

  describe('with a title menu', () => {
    const menuTrigger = () =>
      screen.getByRole('button', { name: 'Type: People' });

    it('should put the title, named by its text alone, above the line that holds the menu', () => {
      const { container } = renderSidenav({
        titleMenu,
        prev: PREV,
        next: NEXT,
      });

      const heading = screen.getByRole('heading', { level: 1 });
      const line = assertDefined(container.querySelector('.sidenav-title'));
      expect(heading).toHaveAccessibleName('Shows');
      expect(line).not.toContainElement(heading);
      expect(follows(heading, line)).toBe(true);
      expect(line).toContainElement(menuTrigger());
    });

    it('should put the menu between the carets, the controls and the eye after them', () => {
      renderSidenav({ titleMenu, prev: PREV, next: NEXT, controls, eye });

      const inOrder = [
        screen.getByRole('link', { name: 'Previous page' }),
        menuTrigger(),
        screen.getByRole('link', { name: 'Next page' }),
        screen.getByRole('button', { name: 'Period' }),
        screen.getByRole('button', { name: 'Fade or hide' }),
      ];
      inOrder.slice(1).forEach((control, index) =>
        expect(follows(assertDefined(inOrder.at(index)), control)).toBe(true)
      );
    });

    it('should show the spinner after the menu, while loading with no next caret', () => {
      const { container } = renderSidenav({ titleMenu, loading: true });

      const spinner = assertDefined(pendingSpinnerOf(container), 'No spinner');
      expect(follows(menuTrigger(), spinner)).toBe(true);
    });

    // The collapsed class hides everything but the title, so a trigger inside it would take focus.
    it('should keep the menu out of the title, under the collapsed class, while collapsed', () => {
      const { container } = renderSidenav({
        titleMenu,
        collapse: { expanded: false, onToggle: NOOP_FN },
      });

      expect(container.querySelector('.trakt-sidenav.is-collapsed'))
        .toContainElement(menuTrigger());
      expect(screen.getByRole('heading', { level: 1 }))
        .not.toContainElement(menuTrigger());
    });
  });

  it('should keep the title in its line, with no menu beside it, without a title menu', () => {
    const { container } = renderSidenav({ prev: PREV, next: NEXT });

    const line = container.querySelector('.sidenav-title');
    expect(line).toContainElement(screen.getByRole('heading', { level: 1 }));
    expect(line).not.toHaveClass('has-menu');
  });
});
