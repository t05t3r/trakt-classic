import { SILO_EPISODE_COMMENTS_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { describeTitleCommentsRoute } from '$test/beds/summary/describeTitleCommentsRoute.ts';
import { load as titleLoad } from '../+page.ts';
import { load, ssr } from './+page.ts';
import Page from './+page.svelte';

describeTitleCommentsRoute({
  load,
  titleLoad,
  ssr,
  renderRoute: (data) =>
    renderComponent(Page, {
      props: {
        params: { slug: ShowSiloMappedMock.slug, season: '1', episode: '1' },
        data,
      },
    }),
  commentsUrl: SILO_EPISODE_COMMENTS_URL,
});
