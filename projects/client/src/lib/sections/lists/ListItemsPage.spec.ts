import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { OTHER_USER_PROFILE } from '$mocks/data/users/OTHER_USER_PROFILE.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pagedReadingOf } from '$test/beds/lists/pagedReadingOf.ts';
import ListItemsPageHost from '$test/beds/lists/ListItemsPageHost.svelte';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { screen, within } from '@testing-library/svelte';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';

type Row = Readonly<{ id: number; title: string }>;

const ROWS: ReadonlyArray<Row> = [
  { id: 1, title: 'Heretic' },
  { id: 2, title: 'Silo' },
];

const READY = { kind: 'ready', data: ROWS } as const;

const PAGE_1 = { page: 1 };
const PAGE_2 = { page: 2 };

type Pages = Readonly<{ current: number; total: number | undefined }>;

const readingOf = (
  status: SectionStatus<ReadonlyArray<Row>>,
  pages: Pages = { current: 1, total: 1 },
) => ({ ...pagedReadingOf({ status, ...pages }), cover: undefined });

type Reading = ReturnType<typeof readingOf>;

// Each page's read starts loading, with no total, until the spec lands it.
const readStreams = () => {
  const streams = new Map<number, BehaviorSubject<Reading>>();
  const read = ({ page }: { page: number }) => {
    const stream = new BehaviorSubject(
      readingOf(LOADING_STATUS, { current: page, total: undefined }),
    );
    streams.set(page, stream);
    return stream;
  };
  const land = async (page: number, status: Reading['status']) => {
    streams.get(page)?.next(readingOf(status, { current: page, total: 3 }));
    await tick();
  };

  return { read, land };
};

const readReady = () => of(readingOf(READY));

const toolbarOutput = () =>
  screen.getByRole('status', { name: 'Toolbar reading' });

const gridButton = () =>
  screen.getByRole('button', { name: /^Heretic on page/ });

describe('ListItemsPage', () => {
  it('should render nothing until the values are known', () => {
    const { container } = renderComponent(ListItemsPageHost, {
      props: { values: undefined, read: readReady },
    });

    expect(container.querySelector('.trakt-list-items-section')).toBeNull();
  });

  it('should stay busy, with the toolbar and no copy, while the read loads', () => {
    const { container } = renderComponent(ListItemsPageHost, {
      props: {
        values: PAGE_1,
        read: () => of(readingOf(LOADING_STATUS)),
      },
    });

    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(toolbarOutput()).toHaveTextContent(/^Page 1, loading$/);
    expect(screen.queryByText(/^Nothing on page/)).toBeNull();
    expect(posterGridCells(container)).toHaveLength(0);
  });

  it('should hand the grid the rows and the values', () => {
    renderComponent(ListItemsPageHost, {
      props: { values: PAGE_1, read: readReady },
    });

    expect(gridButton()).toHaveTextContent(/^Heretic on page 1$/);
  });

  it('should hand the grid the key of the values', () => {
    renderComponent(ListItemsPageHost, {
      props: { values: PAGE_1, read: readReady },
    });

    expect(screen.getByRole('list', { name: 'Grid under {"page":1}' }))
      .toBeInTheDocument();
  });

  it('should give the empty text of the values and the reading', () => {
    renderComponent(ListItemsPageHost, {
      props: {
        values: PAGE_2,
        read: () => of(readingOf({ kind: 'empty' }, { current: 1, total: 3 })),
      },
    });

    expect(screen.getByText('Nothing on page 2 of 3')).toBeInTheDocument();
  });

  it('should keep the grid across new values', async () => {
    const { rerender } = renderComponent(ListItemsPageHost, {
      props: { values: PAGE_1, read: readReady },
    });
    const cell = gridButton();

    await rerender({ values: PAGE_2, read: readReady });

    expect(gridButton()).toHaveTextContent(/^Heretic on page 2$/);
    expect(gridButton()).toBe(cell);
  });

  describe("a later values' read", () => {
    const busy = (container: HTMLElement) =>
      container.querySelector('[aria-busy="true"]');

    const renderLanded = async () => {
      const { read, land } = readStreams();
      const rendered = renderComponent(ListItemsPageHost, {
        props: { values: PAGE_1, read },
      });
      await land(1, READY);
      const cell = gridButton();
      await rendered.rerender({ values: PAGE_2, read });

      return { ...rendered, read, land, cell };
    };

    it('should keep the cards, under the values and key that built them, busy while it loads', async () => {
      const { container, cell } = await renderLanded();

      expect(gridButton()).toBe(cell);
      expect(gridButton()).toHaveTextContent(/^Heretic on page 1$/);
      expect(screen.getByRole('list', { name: 'Grid under {"page":1}' }))
        .toBeInTheDocument();
      expect(busy(container)).not.toBeNull();
    });

    it('should hand the toolbar the new values and their loading reading', async () => {
      await renderLanded();

      expect(toolbarOutput()).toHaveTextContent(/^Page 2, loading$/);
    });

    it('should show the new page with the total held until its own is known', async () => {
      await renderLanded();

      const top = screen.getByRole('navigation', { name: 'Pagination, top' });
      expect(within(top).getByRole('link', { name: '2' }))
        .toHaveAttribute('aria-current', 'page');
      expect(within(top).getByRole('link', { name: '3' })).toBeVisible();
    });

    it('should leave the pagination out until its own total is known, when more than the page changed', async () => {
      const { rerender, read } = await renderLanded();

      await rerender({ values: { page: 3, sort: 'title' }, read });

      expect(gridButton()).toHaveTextContent(/^Heretic on page 1$/);
      expect(screen.queryByRole('navigation', { name: 'Pagination, top' }))
        .toBeNull();
    });

    it('should swap in its cards once ready, in the cell that stays', async () => {
      const { container, land, cell } = await renderLanded();

      await land(2, READY);

      expect(gridButton()).toBe(cell);
      expect(gridButton()).toHaveTextContent(/^Heretic on page 2$/);
      expect(screen.getByRole('list', { name: 'Grid under {"page":2}' }))
        .toBeInTheDocument();
      expect(busy(container)).toBeNull();
    });

    it('should give its empty text once it is empty', async () => {
      const { container, land } = await renderLanded();

      await land(2, { kind: 'empty' });

      expect(screen.getByText('Nothing on page 2 of 3')).toBeVisible();
      expect(posterGridCells(container)).toHaveLength(0);
    });

    it('should offer a retry once it fails', async () => {
      const { container, land } = await renderLanded();

      await land(2, FAILED_STATUS);

      expect(screen.getByRole('button', { name: 'Retry' })).toBeVisible();
      expect(posterGridCells(container)).toHaveLength(0);
    });
  });

  describe('a reload under the same values', () => {
    it('should keep the cards busy and hand the toolbar the loading reading', async () => {
      const { read, land } = readStreams();
      const { container } = renderComponent(ListItemsPageHost, {
        props: { values: PAGE_1, read },
      });
      await land(1, READY);
      const cell = gridButton();

      await land(1, LOADING_STATUS);

      expect(gridButton()).toBe(cell);
      expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
      expect(toolbarOutput()).toHaveTextContent(/^Page 1, loading$/);
    });
  });

  describe('new values whose read has yet to give a reading', () => {
    // Page 1 lands at once; any later page's read gives nothing until the spec lands it.
    const readQuiet = () => {
      const streams = new Map<number, Subject<Reading>>();
      const read = ({ page }: { page: number }) => {
        if (page === 1) return of(readingOf(READY, { current: 1, total: 3 }));
        const stream = new Subject<Reading>();
        streams.set(page, stream);
        return stream;
      };
      const land = async (page: number) => {
        streams.get(page)?.next(readingOf(READY, { current: page, total: 3 }));
        await tick();
      };

      return { read, land };
    };

    it('should hold the cards under the values that built them, busy, and not under the new ones', async () => {
      const { read } = readQuiet();
      const { container, rerender } = renderComponent(ListItemsPageHost, {
        props: { values: PAGE_1, read },
      });
      const cell = gridButton();

      await rerender({ values: PAGE_2, read });

      expect(gridButton()).toBe(cell);
      expect(gridButton()).toHaveTextContent(/^Heretic on page 1$/);
      expect(screen.getByRole('list', { name: 'Grid under {"page":1}' }))
        .toBeInTheDocument();
      expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
      expect(toolbarOutput()).toHaveTextContent(/^Page 2, unread$/);
    });

    it('should swap in the new cards once their read gives them', async () => {
      const { read, land } = readQuiet();
      const { container, rerender } = renderComponent(ListItemsPageHost, {
        props: { values: PAGE_1, read },
      });
      await rerender({ values: PAGE_2, read });

      await land(2);

      expect(gridButton()).toHaveTextContent(/^Heretic on page 2$/);
      expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    });
  });

  describe('the cover', () => {
    it('should put the page under the tab of the own cover it is given', async () => {
      const { userLoaded } = renderComponent(ListItemsPageHost, {
        props: {
          values: PAGE_1,
          read: readReady,
          coverChoice: { selected: 'history' },
        },
      });
      await userLoaded;

      expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(
        'History',
      );
    });

    it("should put the page under an owner's cover", async () => {
      const { userLoaded } = renderComponent(ListItemsPageHost, {
        props: {
          values: PAGE_1,
          read: readReady,
          coverChoice: { owner: OTHER_USER_PROFILE },
        },
      });
      await userLoaded;

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /^Kim Kitsuragi$/,
      );
      expect(gridButton()).toHaveTextContent(/^Heretic on page 1$/);
    });
  });

  it('should hold no cards across values that turned undefined', async () => {
    const { read, land } = readStreams();
    const { container, rerender } = renderComponent(ListItemsPageHost, {
      props: { values: PAGE_1, read },
    });
    await land(1, READY);

    await rerender({ values: undefined, read });
    await rerender({ values: PAGE_2, read });

    expect(posterGridCells(container)).toHaveLength(0);
    expect(toolbarOutput()).toHaveTextContent(/^Page 2, loading$/);
  });
});
