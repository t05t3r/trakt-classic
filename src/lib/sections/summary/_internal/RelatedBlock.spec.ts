import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { posterGrid } from '#test/beds/media/posterGrid.ts';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { FavoritedInput } from '#lib/features/media-card/toFavoritedInput.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '#mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowDevsMappedMock } from '#mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { findDroppedDevs } from '#test/beds/media-card/findDroppedDevs.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RelatedBlock from './RelatedBlock.svelte';

const REGION_NAME = 'If you like FROM, check out...';

// Heretic, which the viewer rated 10, then five unrated Matrix copies.
const RELATED: ReadonlyArray<FavoritedInput> = [
  { type: 'movie', movie: MovieHereticMappedMock },
  ...Array.from({ length: 5 }, (_, index) => ({
    type: 'movie' as const,
    movie: {
      ...MovieMatrixMappedMock,
      id: MovieMatrixMappedMock.id + index,
      key: `movie-${MovieMatrixMappedMock.id + index}`,
      slug: `${MovieMatrixMappedMock.slug}-${index}`,
    },
  })),
];

function renderBlock(status: SectionStatus<ReadonlyArray<FavoritedInput>>) {
  return renderComponent(RelatedBlock, {
    props: { title: 'FROM', status },
    factory: () => ({ waitForLateRequests: useWaitForLateRequests() }),
  });
}

describe('section: RelatedBlock', () => {
  it('should title the block with the title in bold', async () => {
    renderBlock({ kind: 'ready', data: RELATED });

    const heading = await screen.findByRole('heading', {
      level: 2,
      name: REGION_NAME,
    });
    expect(heading.querySelector('b')?.textContent).toBe('FROM');
    expect(screen.getByRole('region', { name: REGION_NAME })).toBeVisible();
  });

  it("should render six poster cards, each with the viewer's corner rating once rated", async () => {
    renderBlock({ kind: 'ready', data: RELATED });

    const region = await screen.findByRole('region', { name: REGION_NAME });
    const cards = [...region.querySelectorAll<HTMLElement>('.trakt-poster-card')];
    const first = assertDefined(cards.at(0), 'no card');

    expect(cards).toHaveLength(6);
    expect(await within(first).findByRole('img', { name: 'Your rating: 10' })).toBeVisible();
    expect(region.querySelectorAll('.trakt-corner-rating')).toHaveLength(1);
  });

  it('should badge a dropped show with its drop date', async () => {
    renderBlock({
      kind: 'ready',
      data: [
        { type: 'show', show: ShowDevsMappedMock },
        { type: 'show', show: ShowSiloMappedMock },
      ],
    });

    expect(await findDroppedDevs()).toBeVisible();
    expect(screen.getAllByRole('img', { name: /^Dropped on/ })).toHaveLength(1);
  });

  it('should read no dropped shows for related movies', async () => {
    const requests = await captureRequests(
      async () => {
        const { userLoaded, hooks } = renderBlock({
          kind: 'ready',
          data: RELATED,
        });
        await userLoaded;
        const { waitForLateRequests } = await hooks;
        await waitForLateRequests();
      },
      { pathIncludes: '/users/hidden/dropped' },
    );

    expect(requests).toEqual([]);
  });

  it('should give each card the smaller community rating', async () => {
    renderBlock({ kind: 'ready', data: RELATED });

    const region = await screen.findByRole('region', { name: REGION_NAME });
    const ratings = [...region.querySelectorAll('.trakt-community-rating')];

    expect(ratings).toHaveLength(6);
    expect(ratings.map((rating) => rating.getAttribute('data-variant'))).toEqual(
      Array(6).fill('smaller'),
    );
  });

  // Hiding the last two on tablets, the row gaps and the phone divider are CSS keyed on these marks.
  it('should mark the grid with gaps between rows and the phone divider, with the last two cells past the tablet limit', async () => {
    renderBlock({ kind: 'ready', data: RELATED });

    const region = await screen.findByRole('region', { name: REGION_NAME });
    const grid = posterGrid(region);
    const cells = [...region.querySelectorAll('.poster-grid-cell')];

    expect(grid).toHaveAttribute('data-phone-divider', 'default');
    expect(grid).toHaveAttribute('data-gaps', 'rows');
    expect(cells.map((cell) => cell.classList.contains('is-past-tablet-limit'))).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it('should show the heading with its spinner, and no cards, while loading', async () => {
    renderBlock(LOADING_STATUS);

    const region = await screen.findByRole('region', { name: REGION_NAME });
    const heading = within(region).getByRole('heading', { level: 2 });

    expect(pendingSpinnerOf(heading)).not.toBeNull();
    expect(region.querySelector('.trakt-poster-card')).toBeNull();
  });

  // The block reads no store, so it renders at once, outside the test bed.
  it('should render nothing when there are no related titles', () => {
    const { container } = render(RelatedBlock, {
      props: { title: 'FROM', status: { kind: 'empty' } },
    });

    expect(container.querySelector('*')).toBeNull();
  });

  it('should show the error box and retry on Retry', async () => {
    const retry = vi.fn();
    renderBlock({ kind: 'error', retry });

    const region = await screen.findByRole('region', { name: REGION_NAME });
    expect(region).toHaveTextContent("Couldn't load this section.");

    await userEvent.click(within(region).getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledOnce();
  });
});
