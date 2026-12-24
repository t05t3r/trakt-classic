import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { HereticCollectionListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticCollectionListsResponseMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { server } from '$mocks/server.ts';
import { describeTitleListsPage } from '$test/beds/summary/describeTitleListsPage.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { serveCreditScenes } from '$test/beds/summary/serveCreditScenes.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { within } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import MovieListsPage from './MovieListsPage.svelte';

describeTitleListsPage({
  page: MovieListsPage,
  title: { slug: MovieHereticMappedMock.slug },
  path: '/movies/heretic-2024',
  posterName: '"Heretic" poster',
  officialListsUrl: HERETIC_OFFICIAL_LISTS_URL,
});

describe('section: MovieListsPage', () => {
  it('should lead the breadcrumb with Lists, then the collection', async () => {
    server.use(
      http.get(
        HERETIC_OFFICIAL_LISTS_URL,
        () => HttpResponse.json(HereticCollectionListsResponseMock),
      ),
    );
    renderComponent(MovieListsPage, {
      props: { slug: MovieHereticMappedMock.slug, type: 'official' },
    });

    const crumb = await findBreadcrumb();
    const collection = await within(crumb).findByRole('link', {
      name: 'Heretic Collection',
    });
    expect(crumb).toHaveTextContent(/^Lists\s?Heretic Collection$/);
    expect(collection).toHaveAttribute('href', OFFICIAL_LIST_PAGE_PATH);
  });

  it("should tag the movie's credit scenes after the breadcrumb, in its bar", async () => {
    serveCreditScenes();
    const { container } = renderComponent(MovieListsPage, {
      props: { slug: MovieHereticMappedMock.slug, type: 'personal' },
    });

    await findBreadcrumb();

    expect(container.querySelector('.hero-bar'))
      .toHaveTextContent(/^Lists\s?Post Credits ×2/);
  });
});
