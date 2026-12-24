import { SILO_SEASON_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_SEASON_OFFICIAL_LISTS_URL.ts';
import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { describeTitleListsPage } from '$test/beds/summary/describeTitleListsPage.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SeasonListsPage from './SeasonListsPage.svelte';

describeTitleListsPage({
  page: SeasonListsPage,
  title: SILO_SEASON_PARAMS,
  path: '/shows/silo/seasons/1',
  posterName: '"Season 1 of Silo" poster',
  officialListsUrl: SILO_SEASON_OFFICIAL_LISTS_URL,
});

describe('section: SeasonListsPage', () => {
  it('should lead the breadcrumb with Lists, then the show', async () => {
    renderComponent(SeasonListsPage, {
      props: { ...SILO_SEASON_PARAMS, type: 'official' },
    });

    const crumb = await findBreadcrumb();
    expect(crumb).toHaveTextContent(/^Lists\s?Silo$/);
    expect(within(crumb).getByRole('link', { name: 'Silo' }))
      .toHaveAttribute('href', '/shows/silo');
  });

  it("should title the document with the season's own page title", async () => {
    renderComponent(SeasonListsPage, {
      props: { ...SILO_SEASON_PARAMS, type: 'personal' },
    });

    await findBreadcrumb();

    expect(document.title).toBe('Lists: Silo Season 1 · Trakt Classic');
  });
});
