import { mapToAuthData } from '$lib/features/auth/mapToAuthData.ts';
import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import { SearchSiloResponseMock } from '$mocks/data/search/response/SearchSiloResponseMock.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';
import Page from './+page.svelte';

const eventOf = (type?: string) =>
  mockLoadEvent({
    load,
    params: { type },
    url: 'http://localhost/search?query=silo&page=2',
  }).event;

describe('load: search results', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it.each([
    { segment: undefined, type: 'media' },
    { segment: 'shows', type: 'shows' },
    { segment: 'movies', type: 'movies' },
    { segment: 'people', type: 'people' },
    { segment: 'lists', type: 'lists' },
  ])(
    'should read the segment $segment as the type $type at once, reading nothing else',
    ({ segment, type }) => {
      const event = eventOf(segment);

      // A promise would fail here: the page waits on no load.
      expect(load(event)).toEqual({ type });
      expect(event.trackedUrlReads).toEqual([]);
    },
  );
});

describe('page: search results', () => {
  it('should search the type it loaded for the term in the URL', async () => {
    openAt('/search/shows?query=silo');
    servePaged({ url: SEARCH_URL, body: SearchSiloResponseMock });

    const requests = await captureRequests(async () => {
      const { container } = renderComponent(Page, {
        props: {
          params: { type: 'shows' },
          data: {
            type: 'shows',
            // The layouts' data, which the page never reads.
            auth: mapToAuthData(null),
            queryClient: createQueryClient(),
          },
        },
      });
      await waitFor(() => expect(posterCardNames(container)).toEqual(['Silo']));
    }, { pathIncludes: '/search/' });

    expect(requests).toEqual(['GET /search/show']);
    expect(screen.getByRole('button', { name: 'Type: Shows' }))
      .toBeInTheDocument();
  });
});
