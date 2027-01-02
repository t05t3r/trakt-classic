import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { describeTitlePeopleRoute } from '#test/beds/summary/describeTitlePeopleRoute.ts';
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
        params: { slug: ShowSiloMappedMock.slug, season: '1', episode: '1' },
        data,
      },
    }),
  trigger: 'Actors: Season Regulars 7',
});
