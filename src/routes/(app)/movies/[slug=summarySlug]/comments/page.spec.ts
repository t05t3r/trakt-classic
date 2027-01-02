import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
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
        params: { slug: MovieHereticMappedMock.slug },
        data,
      },
    }),
  commentsUrl: HERETIC_COMMENTS_URL,
});
