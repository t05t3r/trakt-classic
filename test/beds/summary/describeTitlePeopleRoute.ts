import {
  type LayoutsData,
  layoutsData,
} from '#test/beds/component/layoutsData.ts';
import { itLoadsAsTitlePage } from '#test/beds/summary/itLoadsAsTitlePage.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

type DescribeTitlePeopleRouteProps =
  & Parameters<typeof itLoadsAsTitlePage>[0]
  & {
    // Renders the route's page with this data.
    renderRoute: (data: LayoutsData) => unknown;
    // The Department menu's button on the title's first group.
    trigger: string;
  };

export function describeTitlePeopleRoute(
  { renderRoute, trigger, ...loads }: DescribeTitlePeopleRouteProps,
): void {
  describe('title people route', () => {
    itLoadsAsTitlePage(loads);

    it("should show the title's people", async () => {
      // The layouts' data, which the page never reads.
      renderRoute(layoutsData());

      expect(await screen.findByRole('button', { name: trigger }))
        .toBeInTheDocument();
    });
  });
}
