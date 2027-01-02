import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { describeTitlePeopleRoute } from '$test/beds/summary/describeTitlePeopleRoute.ts';
import { load as titleLoad } from '../+page.ts';
import { load, ssr } from './+page.ts';
import Page from './+page.svelte';

describeTitlePeopleRoute({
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
  trigger: 'Actors: Cast 15',
});
