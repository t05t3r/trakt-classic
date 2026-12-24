import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { HERETIC_PERSONAL_LISTS_URL } from '$mocks/data/movies/HERETIC_PERSONAL_LISTS_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { describeTitleListsRoute } from '$test/beds/summary/describeTitleListsRoute.ts';
import { describe, expect, it } from 'vitest';
import { load as titleLoad } from '../../+page.ts';
import { load, ssr } from './+page.ts';
import Page from './+page.svelte';

describe('load: movie lists', () => {
  it("should load as the movie's own page does, never on the server", () => {
    expect(load).toBe(titleLoad);
    expect(ssr).toBe(false);
  });
});

describeTitleListsRoute({
  renderRoute: ({ type, data }) =>
    renderComponent(Page, {
      props: { params: { slug: MovieHereticMappedMock.slug, type }, data },
    }),
  personalListsUrl: HERETIC_PERSONAL_LISTS_URL,
  officialListsUrl: HERETIC_OFFICIAL_LISTS_URL,
});
