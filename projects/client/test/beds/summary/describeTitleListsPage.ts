import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
import { SECOND_LIST_RESPONSE } from '$mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { listRowNames } from '$test/beds/lists/listRowNames.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, within } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { beforeEach, describe, expect, it } from 'vitest';

type DescribeTitleListsPageProps<P extends Record<string, unknown>> = {
  page: Component<P & { type: TitleListsType }>;
  // The props that name the title.
  title: P;
  // The title's own path.
  path: string;
  posterName: string;
  // The title's `lists/official/popular` request.
  officialListsUrl: string;
};

export function describeTitleListsPage<P extends Record<string, unknown>>(
  { page, title, path, posterName, officialListsUrl }:
    DescribeTitleListsPageProps<P>,
) {
  describe('title lists page', () => {
    const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

    const renderPage = (search = '') => {
      openAt(`${path}/lists/official${search}`);
      return renderComponent(page, { props: { ...title, type: 'official' } });
    };

    beforeEach(() => {
      setLayout('desktop');
    });

    it("should link the title and both posters, named for it, to the title's own page", async () => {
      renderPage();

      const heading = await screen.findByRole('heading', { level: 1 });

      expect(within(heading).getByRole('link')).toHaveAttribute('href', path);
      expect(hrefsOf(posterName)).toEqual([path, path]);
    });

    it('should mark Lists as the current page in the breadcrumb, as plain text on a filtered page too', async () => {
      renderPage();

      const breadcrumb = await findBreadcrumb();

      const current = within(breadcrumb).getByText('Lists');
      expect(current).toHaveAttribute('aria-current', 'page');
      expect(current.closest('a')).toBeNull();
    });

    it("should read the title's lists of the type, at the URL's sort and page", async () => {
      const searches = recordSearches(
        officialListsUrl.replace('/popular', '/likes'),
        [SECOND_LIST_RESPONSE],
      );
      renderPage('?sort=likes&page=2');

      await screen.findByRole('heading', { name: SECOND_LIST_RESPONSE.name });

      expect(listRowNames()).toEqual([SECOND_LIST_RESPONSE.name]);
      expect(searches.at(0)?.get('page')).toBe('2');
    });

    it("should link the title's lists page of the type shown and of every type", async () => {
      servePaged({ url: officialListsUrl, body: [], itemCount: 0 });
      renderPage();

      expect(await screen.findByRole('link', { name: '0 Lists' }))
        .toHaveAttribute('href', `${path}/lists/official`);
      expect(screen.getByRole('link', { name: 'See all lists' }))
        .toHaveAttribute('href', `${path}/lists/all`);
    });
  });
}
