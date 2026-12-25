import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { frameGridColumns } from '$test/beds/media/frameGridColumns.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import {
  type NumberedPoster,
  numberedPosters,
} from '$test/beds/pagination/numberedPosters.ts';
import { posterControls } from '$test/beds/pagination/posterControls.ts';
import { posterItem } from '$test/beds/pagination/posterItem.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import FrameGrid from './FrameGrid.svelte';
import type { FrameGridProps } from './FrameGridProps.ts';

const STEPS = {
  prev: { href: null, label: 'Previous page' },
  next: { href: '/movies/trending?page=2', label: 'Next page' },
} as const;

const PROPS: FrameGridProps<NumberedPoster> = {
  status: { kind: 'ready', data: numberedPosters(3) },
  emptyText: 'No posters.',
  key: (poster) => poster.id,
  item: posterItem,
};

function renderGrid(overrides: Partial<FrameGridProps<NumberedPoster>> = {}) {
  const props = { ...PROPS, ...overrides };
  const { container, rerender } = render(FrameGrid<NumberedPoster>, { props });
  const body = assertDefined(
    container.querySelector<HTMLElement>('.trakt-frame-grid'),
  );

  return {
    container,
    body,
    showStatus: (status: FrameGridProps<NumberedPoster>['status']) =>
      rerender({ ...props, status }),
  };
}

describe('section: FrameGrid', () => {
  describe('ready', () => {
    it('should draw each item in the frame grid, in order', () => {
      const { container } = renderGrid();

      expect(posterGrid(container)).toHaveAttribute('data-variant', 'frame');
      expect(posterGridCells(container).map((cell) => cell.textContent))
        .toEqual(['Poster 1', 'Poster 2', 'Poster 3']);
    });

    // With no count set, the CSS takes the global poster column counts.
    it.each(
      [
        { art: 'fanart', columns: ['4', '3', '3', '2', '1'] },
        { art: undefined, columns: ['', '', '', '', ''] },
      ] as const,
    )(
      'should set the column counts $columns for $art art',
      ({ art, columns }) => {
        const { container } = renderGrid({ art });

        expect(frameGridColumns(posterGrid(container))).toEqual(columns);
      },
    );

    // The hero pair is CSS keyed on this mark.
    it('should mark the hero pair only when asked', () => {
      const hero = renderGrid({ hasHeroPair: true });
      const plain = renderGrid();

      expect(posterGrid(hero.container)).toHaveAttribute('data-hero');
      expect(posterGrid(plain.container)).not.toHaveAttribute('data-hero');
    });

    it('should end the grid with the page steps it is given', () => {
      const { container } = renderGrid({ steps: STEPS });

      expect(posterGrid(container).lastElementChild).toContainElement(
        screen.getByRole('link', { name: 'Next page' }),
      );
      expect(posterGridCells(container)).toHaveLength(3);
    });

    it('should draw no page steps without them', () => {
      const { container } = renderGrid();

      expect(container.querySelector('.poster-grid-trailing')).toBeNull();
    });
  });

  it('should read busy, with no spinner and no grid, while it loads', () => {
    const { container, body } = renderGrid({ status: LOADING_STATUS });

    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(pendingSpinnerOf(container)).toBeNull();
    expect(body).toHaveTextContent(/^$/);
  });

  it('should show its empty text in place of the grid', () => {
    const { container, body } = renderGrid({ status: EMPTY_STATUS });

    expect(body).toHaveTextContent(/^No posters\.$/);
    expect(container.querySelector('.trakt-poster-grid')).toBeNull();
  });

  describe('the page steps outside the grid', () => {
    const pagination = () =>
      screen.queryByRole('navigation', { name: 'Pagination' });

    it.each(
      [
        {
          side: 'previous',
          steps: {
            prev: { href: '/movies/trending', label: 'Previous page' },
            next: { href: null, label: 'Next page' },
          },
          link: { name: 'Previous page', href: '/movies/trending' },
        },
        {
          side: 'next',
          steps: STEPS,
          link: { name: 'Next page', href: '/movies/trending?page=2' },
        },
      ] as const,
    )(
      'should follow the empty box when there is a $side page',
      ({ steps, link }) => {
        const { body } = renderGrid({ status: EMPTY_STATUS, steps });

        expect(screen.getByText('No posters.')).toBeVisible();
        expect(body.lastElementChild).toBe(pagination());
        expect(screen.getByRole('link', { name: link.name }))
          .toHaveAttribute('href', link.href);
      },
    );

    it.each<
      & { name: string }
      & Pick<
        FrameGridProps<NumberedPoster>,
        'status' | 'steps'
      >
    >([
      {
        name: 'an empty list of one page',
        status: EMPTY_STATUS,
        steps: { prev: STEPS.prev, next: { href: null, label: 'Next page' } },
      },
      {
        name: 'an empty list with no steps',
        status: EMPTY_STATUS,
        steps: undefined,
      },
      { name: 'an error', status: FAILED_STATUS, steps: STEPS },
      { name: 'a loading page', status: LOADING_STATUS, steps: STEPS },
    ])('should be left out for $name', ({ status, steps }) => {
      renderGrid({ status, steps });

      expect(pagination()).toBeNull();
    });
  });

  // The box's margin, which a caller sets, is CSS keyed on this class.
  it.each(
    [
      { status: EMPTY_STATUS, isState: true },
      { status: FAILED_STATUS, isState: true },
      { status: LOADING_STATUS, isState: false },
      { status: PROPS.status, isState: false },
    ] as const,
  )(
    'should set the state mark of a body whose status is $status.kind to $isState',
    ({ status, isState }) => {
      const { body } = renderGrid({ status });

      expect(body.classList.contains('is-state')).toBe(isState);
    },
  );

  it('should show the error box with a retry that runs the read again, its focus held on the body', async () => {
    const retry = vi.fn();
    const { body, showStatus } = renderGrid({
      status: { kind: 'error', retry },
    });

    expect(screen.getByText("Couldn't load this section.")).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await showStatus(LOADING_STATUS);

    expect(retry).toHaveBeenCalledOnce();
    expect(body).toHaveFocus();
  });

  it.each(REMOVALS)(
    "should hand the focus to the next item's first control when an item leaves, where removal $removal",
    async ({ emulate }) => {
      const items = numberedPosters(3);
      const { container, showStatus } = renderGrid({
        status: { kind: 'ready', data: items },
        item: posterControls,
      });
      const leaving = assertDefined(posterGridCells(container).at(1));
      emulate();

      screen.getByRole('button', { name: 'Watch 2' }).focus();
      await showStatus({
        kind: 'ready',
        data: items.filter(({ id }) => id !== 2),
      });

      expect(leaving.isConnected).toBe(false);
      expect(screen.getByRole('button', { name: 'Watch 3' })).toHaveFocus();
    },
  );
});
