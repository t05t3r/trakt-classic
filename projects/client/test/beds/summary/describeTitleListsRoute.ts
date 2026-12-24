import type { AuthData } from '$lib/features/auth/models/AuthData.ts';
import { mapToAuthData } from '$lib/features/auth/mapToAuthData.ts';
import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import type { QueryClient } from '@tanstack/query-core';
import type { TitleListsSegment } from '$lib/requests/models/TitleListsType.ts';
import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { SECOND_LIST_RESPONSE } from '$mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { listRowNames } from '$test/beds/lists/listRowNames.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

type RouteProps = {
  type: TitleListsSegment | undefined;
  data: { auth: AuthData; queryClient: QueryClient };
};

type DescribeTitleListsRouteProps = {
  load: unknown;
  // The `load` of the title's own page.
  titleLoad: unknown;
  ssr: boolean;
  // Renders the route's page with these props, its type undefined on the bare path.
  renderRoute: (props: RouteProps) => unknown;
  // The title's `lists/<type>/popular` requests.
  personalListsUrl: string;
  officialListsUrl: string;
};

export function describeTitleListsRoute(
  { load, titleLoad, ssr, renderRoute, personalListsUrl, officialListsUrl }:
    DescribeTitleListsRouteProps,
) {
  describe('title lists route', () => {
    it("should load as the title's own page does, never on the server", () => {
      expect(load).toBe(titleLoad);
      expect(ssr).toBe(false);
    });

    it.each(
      [
        { type: undefined, shown: 'personal', list: LIST_RESPONSE.name },
        {
          type: 'official',
          shown: 'official',
          list: SECOND_LIST_RESPONSE.name,
        },
      ] as const,
    )(
      "should show the title's $shown lists when the URL's type is $type",
      async ({ type, list }) => {
        servePaged({ url: personalListsUrl, body: [LIST_RESPONSE] });
        servePaged({ url: officialListsUrl, body: [SECOND_LIST_RESPONSE] });
        renderRoute({
          type,
          // The layouts' data, which the page never reads.
          data: { auth: mapToAuthData(null), queryClient: createQueryClient() },
        });

        await screen.findByRole('heading', { name: list });

        expect(listRowNames()).toEqual([list]);
      },
    );
  });
}
