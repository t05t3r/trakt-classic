import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WatchlistPreviewMappedMock } from '$mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { LISTS_URL } from '$mocks/data/users/LISTS_URL.ts';
import { PersonalListsResponseMock } from '$mocks/data/users/response/PersonalListsResponseMock.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ListsIndexPage from './ListsIndexPage.svelte';

const SLUG = ExtendedUserSettingsMappedMock.slug;

async function renderPage() {
  const { container, userLoaded } = renderComponent(ListsIndexPage, {
    props: { slug: SLUG },
  });
  await userLoaded;

  return container;
}

describe('section: ListsIndexPage', () => {
  it('should title the document Lists', async () => {
    await renderPage();

    expect(document.title).toBe('Lists · Trakt Classic');
  });

  it('should draw the first watchlist item as the cover, under the Lists tab, with no fade', async () => {
    const container = await renderPage();

    const cover = toListItemCover(
      assertDefined(WatchlistPreviewMappedMock.at(0)),
    );
    await waitFor(() =>
      expect(container.querySelector(`img[src="${cover}"]`))
        .toHaveAttribute('data-position', 'cover')
    );
    expect(screen.getByRole('link', { current: 'page' }))
      .toHaveTextContent('Lists');
    expect(container.querySelector('.cover-shade')).toBeNull();
  });

  it('should list the Built-in rows, then the personal lists', async () => {
    await renderPage();

    expect(
      await screen.findByRole('heading', {
        level: 3,
        name: 'My personal list',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Watchlist', 'Favorites', 'My personal list']);
  });

  describe('count', () => {
    it('should count the personal lists alone, by the align-left glyph', async () => {
      await renderPage();

      await waitFor(() =>
        expect(countStat('List')).toHaveTextContent(/^1 List$/)
      );
      expect(glyphClasses(countStat('List'))).toEqual([
        expect.stringContaining('tabler-icon-align-left'),
      ]);
    });

    it('should show the larger glyph and the word beside the count', async () => {
      await renderPage();

      await waitFor(() =>
        expect(countStat('List')).toHaveTextContent(/^1 List$/)
      );
      expect(countStat('List')).toHaveAttribute('data-size', 'lg');
      expect(countStat('List')).toHaveAttribute('data-label', 'wide');
    });

    it('should count no lists as 0', async () => {
      servePaged({ url: LISTS_URL, body: [] });
      await renderPage();

      await waitFor(() =>
        expect(countStat('Lists')).toHaveTextContent(/^0 Lists$/)
      );
    });

    it('should show no count while the lists load', async () => {
      holdRequest({
        method: 'get',
        url: LISTS_URL,
        answer: () => pagedResponse({ body: PersonalListsResponseMock }),
      });
      const container = await renderPage();

      expect(container.querySelector('.trakt-status-frame'))
        .toHaveAttribute('aria-busy', 'true');
      expect(queryCountStat('Lists')).toBeNull();
    });

    it('should show no count when the lists fail', async () => {
      failOnce(LISTS_URL);
      await renderPage();

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toBeInTheDocument();
      expect(queryCountStat('Lists')).toBeNull();
    });

    it('should show no count once a refetch fails on a later page, the last count known', async () => {
      const { userLoaded, hooks: invalidate } = renderComponent(
        ListsIndexPage,
        {
          props: { slug: SLUG },
          factory: () => useInvalidator().invalidate,
        },
      );
      await userLoaded;
      await waitFor(() =>
        expect(countStat('List')).toHaveTextContent(/^1 List$/)
      );
      serveTwoPages({
        url: LISTS_URL,
        first: PersonalListsResponseMock,
        second: notFound,
      });

      await (await invalidate)(InvalidateAction.Listed);

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toBeInTheDocument();
      expect(queryCountStat('List')).toBeNull();
    });

    it('should spin in the toolbar, not in the rows, while the lists load', async () => {
      holdRequest({
        method: 'get',
        url: LISTS_URL,
        answer: () => pagedResponse({ body: PersonalListsResponseMock }),
      });
      const container = await renderPage();

      expect(container.querySelector('.trakt-status-frame'))
        .toHaveAttribute('aria-busy', 'true');
      expect(
        pendingSpinnerOf(
          assertDefined(container.querySelector('.trakt-subnav-toolbar')),
        ),
      ).not.toBeNull();
      expect(
        pendingSpinnerOf(
          assertDefined(container.querySelector('.trakt-status-frame')),
        ),
      ).toBeNull();
    });
  });
});
