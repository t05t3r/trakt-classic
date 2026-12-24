import { SILO_EPISODE_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_EPISODE_OFFICIAL_LISTS_URL.ts';
import { SILO_EPISODE_PERSONAL_LISTS_URL } from '$mocks/data/shows/SILO_EPISODE_PERSONAL_LISTS_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { describeTitleListsRoute } from '$test/beds/summary/describeTitleListsRoute.ts';
import { load as titleLoad } from '../../+page.ts';
import { load, ssr } from './+page.ts';
import Page from './+page.svelte';

describeTitleListsRoute({
  load,
  titleLoad,
  ssr,
  renderRoute: ({ type, data }) =>
    renderComponent(Page, {
      props: {
        params: {
          slug: ShowSiloMappedMock.slug,
          season: '1',
          episode: '1',
          type,
        },
        data,
      },
    }),
  personalListsUrl: SILO_EPISODE_PERSONAL_LISTS_URL,
  officialListsUrl: SILO_EPISODE_OFFICIAL_LISTS_URL,
});
