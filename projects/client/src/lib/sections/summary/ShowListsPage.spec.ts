import { SILO_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_OFFICIAL_LISTS_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describeTitleListsPage } from '$test/beds/summary/describeTitleListsPage.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ShowListsPage from './ShowListsPage.svelte';

describeTitleListsPage({
  page: ShowListsPage,
  title: { slug: ShowSiloMappedMock.slug },
  path: '/shows/silo',
  posterName: '"Silo" poster',
  officialListsUrl: SILO_OFFICIAL_LISTS_URL,
});

describe('section: ShowListsPage', () => {
  it("should crumb the show's lists page alone", async () => {
    renderComponent(ShowListsPage, {
      props: { slug: ShowSiloMappedMock.slug, type: 'all' },
    });

    const crumb = await findBreadcrumb();
    expect(crumb).toHaveTextContent(/^Lists$/);
    expect(within(crumb).queryByRole('link')).toBeNull();
  });
});
