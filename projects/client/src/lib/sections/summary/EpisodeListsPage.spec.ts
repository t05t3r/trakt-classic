import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { SILO_EPISODE_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_EPISODE_OFFICIAL_LISTS_URL.ts';
import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { SILO_EPISODE_SUMMARY_URL } from '$mocks/data/shows/SILO_EPISODE_SUMMARY_URL.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { describeTitleListsPage } from '$test/beds/summary/describeTitleListsPage.ts';
import { expectTagAfterBreadcrumb } from '$test/beds/summary/expectTagAfterBreadcrumb.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { waitFor, within } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import EpisodeListsPage from './EpisodeListsPage.svelte';

describeTitleListsPage({
  page: EpisodeListsPage,
  title: SILO_EPISODE_PARAMS,
  path: '/shows/silo/seasons/1/episodes/1',
  posterName: '"Freedom Day" poster',
  officialListsUrl: SILO_EPISODE_OFFICIAL_LISTS_URL,
});

describe('section: EpisodeListsPage', () => {
  it('should lead the breadcrumb with Lists, then the show and the season', async () => {
    renderComponent(EpisodeListsPage, {
      props: { ...SILO_EPISODE_PARAMS, type: 'me' },
    });

    const crumb = await findBreadcrumb();
    expect(crumb).toHaveTextContent(/^Lists\s?Silo\s?\/\s?Season 1$/);
    expect(within(crumb).getByRole('link', { name: 'Silo' }))
      .toHaveAttribute('href', '/shows/silo');
    expect(within(crumb).getByRole('link', { name: 'Season 1' }))
      .toHaveAttribute('href', '/shows/silo/seasons/1');
  });

  it("should tag the episode's type after the breadcrumb, in its bar", async () => {
    renderComponent(EpisodeListsPage, {
      props: { ...SILO_EPISODE_PARAMS, type: 'personal' },
    });

    expectTagAfterBreadcrumb(await findBreadcrumb(), 'Series Premiere');
  });

  it('should name the untitled episode by its number in the document title and on the poster', async () => {
    server.use(
      http.get(
        SILO_EPISODE_SUMMARY_URL,
        () => HttpResponse.json({ ...EpisodeSiloResponseMock, title: null }),
      ),
    );
    renderComponent(EpisodeListsPage, {
      props: { ...SILO_EPISODE_PARAMS, type: 'personal' },
    });

    await waitFor(() =>
      expect(document.title).toBe('Lists: Silo 1x01 · Trakt Classic')
    );
    expect(hrefsOf('"1x01" poster'))
      .toContain('/shows/silo/seasons/1/episodes/1');
  });
});
