import { commentBodies } from '$test/beds/comments/commentBodies.ts';
import {
  type LayoutsData,
  layoutsData,
} from '$test/beds/component/layoutsData.ts';
import { commentPage } from '$test/beds/request/commentPage.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { itLoadsAsTitlePage } from '$test/beds/summary/itLoadsAsTitlePage.ts';
import { waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

type DescribeTitleCommentsRouteProps =
  & Parameters<typeof itLoadsAsTitlePage>[0]
  & {
    // Renders the route's page with this data.
    renderRoute: (data: LayoutsData) => unknown;
    // The title's `comments` requests, without their order.
    commentsUrl: string;
  };

export function describeTitleCommentsRoute(
  { renderRoute, commentsUrl, ...loads }: DescribeTitleCommentsRouteProps,
): void {
  describe('title comments route', () => {
    itLoadsAsTitlePage(loads);

    it("should show the title's comments", async () => {
      servePaged({
        url: `${commentsUrl}/likes`,
        body: commentPage({ page: 1, count: 1 }),
      });
      // The layouts' data, which the page never reads.
      renderRoute(layoutsData());

      await waitFor(() => expect(commentBodies()).toEqual(['Comment 1']));
    });
  });
}
