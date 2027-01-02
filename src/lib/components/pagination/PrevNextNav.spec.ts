import { readHint } from '#lib/components/tooltip/hint.svelte.ts';
import { expectDirectionalIcon } from '#test/beds/direction/expectDirectionalIcon.ts';
import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import PrevNextNav from './PrevNextNav.svelte';

const PREVIOUS_WEEK = '/calendars/my/shows/2026-06-30';
const NEXT_WEEK = '/calendars/my/shows/2026-07-14';

function bar() {
  return screen.getByRole('navigation', { name: 'Pagination' });
}

describe('component: PrevNextNav', () => {
  it('should link both sides under their labels', () => {
    render(PrevNextNav, {
      props: {
        prev: { href: PREVIOUS_WEEK, label: 'Previous week' },
        next: { href: NEXT_WEEK, label: 'Next week' },
      },
    });

    expect(within(bar()).getByRole('link', { name: 'Previous week' })).toHaveAttribute(
      'href',
      PREVIOUS_WEEK,
    );
    expect(within(bar()).getByRole('link', { name: 'Next week' })).toHaveAttribute(
      'href',
      NEXT_WEEK,
    );
    within(bar())
      .getAllByRole('link')
      .forEach((link) => {
        expect(link).not.toHaveAttribute('aria-disabled');
      });
  });

  it('should give its steps no tooltip, since each shows its label', () => {
    render(PrevNextNav, {
      props: {
        prev: { href: PREVIOUS_WEEK, label: 'Previous week' },
        next: { href: NEXT_WEEK, label: 'Next week' },
      },
    });

    within(bar())
      .getAllByRole('link')
      .forEach((link) => {
        expect(readHint(link)).toBeUndefined();
      });
  });

  it('should show a side with no href as a disabled link that keeps its label', () => {
    render(PrevNextNav, {
      props: {
        prev: { href: null, label: 'Previous page' },
        next: { href: '/shows/trending?page=2', label: 'Next page' },
      },
    });

    const previous = within(bar()).getByRole('link', {
      name: 'Previous page',
    });
    expect(previous).toHaveTextContent('Previous page');
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).not.toHaveAttribute('href');
    previous.focus();
    expect(previous).not.toHaveFocus();
  });

  it('should lead the previous label with its arrow and follow the next label with its own', () => {
    render(PrevNextNav, {
      props: {
        prev: { href: PREVIOUS_WEEK, label: 'Previous week' },
        next: { href: NEXT_WEEK, label: 'Next week' },
      },
    });

    const previous = within(bar()).getByRole('link', { name: 'Previous week' });
    const next = within(bar()).getByRole('link', { name: 'Next week' });
    expect(previous.firstElementChild).toHaveClass('tabler-icon-arrow-left');
    expect(next.lastElementChild).toHaveClass('tabler-icon-arrow-right');
    [previous.firstElementChild, next.lastElementChild].forEach(expectDirectionalIcon);
  });
});
