import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { collapsedCells } from '$test/beds/pagination/collapsedCells.ts';
import {
  type NumberedPoster,
  numberedPosters,
} from '$test/beds/pagination/numberedPosters.ts';
import { numberedRowReveal } from '$test/beds/pagination/numberedRowReveal.ts';
import RowRevealCellsHost from '$test/beds/pagination/RowRevealCellsHost.svelte';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, tick } from 'svelte';
import { beforeEach, describe, expect, expectTypeOf, it } from 'vitest';
import type { RowReveal } from './RowReveal.ts';
import RowRevealCells from './RowRevealCells.svelte';

const setLayout = fakeLayouts({
  desktop: null,
  tablet: WELL_KNOWN_MEDIA_QUERY.tabletSmall,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const moreButton = () => screen.queryByRole('button', { name: 'more' });

describe('component: RowRevealCells', () => {
  beforeEach(() => {
    setLayout('desktop');
  });

  it('should step a phone row by the phone columns by default', async () => {
    setLayout('mobile');
    render(RowRevealCellsHost, { props: { count: 18, rowCount: 2 } });
    expect(collapsedCells(document)).toHaveLength(14);

    await userEvent.click(await screen.findByRole('button', { name: 'more' }));

    expect(collapsedCells(document)).toHaveLength(12);
  });

  it('should keep desktop rows above the phone width by default', () => {
    render(RowRevealCellsHost, { props: { count: 18, rowCount: 2 } });

    expect(collapsedCells(document)).toHaveLength(6);
  });

  // Phone rows counted in desktop columns keep the desktop count of items.
  it.each(['desktop', 'mobile'] as const)(
    'should show no navigator of its own on %s',
    async (layout) => {
      setLayout(layout);
      render(RowRevealCells<NumberedPoster>, {
        props: {
          ...numberedRowReveal({ items: numberedPosters(18) }),
          rowCount: 2,
          rowColumns: { desktop: 6, tablet: 4, mobile: 6 },
        },
      });
      await tick();

      expect(collapsedCells(document)).toHaveLength(6);
      expect(document.querySelector('.trakt-load-more')).toBeNull();
    },
  );

  it('should count its rows in new columns by default', async () => {
    const grid = numberedRowReveal({ items: numberedPosters(18) });
    const { rerender } = render(RowRevealCells<NumberedPoster>, {
      props: { ...grid, rowCount: 2 },
    });
    expect(collapsedCells(document)).toHaveLength(6);

    await rerender({
      ...grid,
      columns: { desktop: 3, tablet: 2, mobile: 2 },
      rowCount: 2,
    });

    expect(collapsedCells(document)).toHaveLength(12);
  });

  it('should let a parent with its own navigator step from the open rows', async () => {
    // "less" scrolls its controls into view, which jsdom cannot do.
    stubScrollIntoView();
    render(RowRevealCellsHost, { props: { count: 8, rowCount: 3 } });

    await userEvent.click(await screen.findByRole('button', { name: 'less' }));

    expect(collapsedCells(document)).toHaveLength(2);
    expect(moreButton()).toBeInTheDocument();
  });

  // The phone gutters, poster divider and fanart spacing are CSS on the root.
  it.each(
    [
      { variant: 'posters', count: 6 },
      { variant: 'fanart', count: 3 },
    ] as const,
  )(
    'should mark its root with the $variant variant',
    ({ variant, count }) => {
      render(RowRevealCells<NumberedPoster>, {
        props: {
          ...numberedRowReveal({ items: numberedPosters(count) }),
          rowCount: 1,
          variant,
        },
      });

      expect(document.querySelector('.trakt-row-reveal-cells'))
        .toHaveAttribute('data-variant', variant);
    },
  );

  it('should leave its root unmarked with no variant', () => {
    render(RowRevealCells<NumberedPoster>, {
      props: {
        ...numberedRowReveal({ items: numberedPosters(6) }),
        rowCount: 1,
      },
    });

    expect(document.querySelector('.trakt-row-reveal-cells')).not
      .toHaveAttribute('data-variant');
  });

  it('should report its reveal in the public shape', () => {
    expectTypeOf<ComponentProps<typeof RowRevealCells>['reveal']>()
      .toEqualTypeOf<RowReveal | undefined>();
  });
});
