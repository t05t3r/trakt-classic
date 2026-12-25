import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import {
  renderUnpagedDiscoverPage,
  type UnpagedDiscoverPage,
} from '$test/beds/discover/renderUnpagedDiscoverPage.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { posterCards } from '$test/beds/media/posterCards.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type Sent = ReadonlyArray<string | null>;

type DescribeUnpagedDiscoverPageProps<V extends DiscoverView> = {
  page: UnpagedDiscoverPage<V>;
  // Heretic, which the user's history holds, before a title it does not hold.
  body: JsonBodyType;
  unwatched: string;
  link: string;
  description: string;
  // The `ignore_watched` of each read, under each eye and once Hide watched is picked.
  ignoreWatched: Readonly<{ off: Sent; fade: Sent; hide: Sent; picked: Sent }>;
  emptyText: string;
  // The cards' names once the retry has read the default answer.
  retried: ReadonlyArray<string>;
};

const ignoreWatchedOf = (search: URLSearchParams) =>
  search.get('ignore_watched');

export function describeUnpagedDiscoverPage<V extends DiscoverView>({
  page,
  body,
  unwatched,
  link,
  description,
  ignoreWatched,
  emptyText,
  retried,
}: DescribeUnpagedDiscoverPageProps<V>) {
  describe('unpaged discover page', () => {
    it('should describe the list and select its link, with neither carets nor a page bar', async () => {
      const { container } = renderUnpagedDiscoverPage(page, { body });
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(2));

      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        description,
      );
      expect(
        within(screen.getByRole('navigation', { name: 'Trakt' })).getByRole(
          'link',
          { current: 'page' },
        ),
      ).toHaveTextContent(link);
      expect(screen.queryAllByRole('link', { name: /page$/ })).toEqual([]);
      expect(screen.queryByRole('navigation', { name: 'Pagination' }))
        .toBeNull();
    });

    it.each(
      [
        {
          eye: 'off',
          drawn: 'both cards unfaded',
          search: '',
          sent: ignoreWatched.off,
          cards: [
            { name: 'Heretic', isFaded: false },
            { name: unwatched, isFaded: false },
          ],
        },
        {
          eye: 'at fade',
          drawn: 'Heretic faded',
          search: '?fade=watched',
          sent: ignoreWatched.fade,
          cards: [
            { name: 'Heretic', isFaded: true },
            { name: unwatched, isFaded: false },
          ],
        },
        {
          eye: 'at hide',
          drawn: `only ${unwatched}`,
          search: '?hide=watched',
          sent: ignoreWatched.hide,
          cards: [{ name: unwatched, isFaded: false }],
        },
      ] as const,
    )(
      'should send ignore_watched $sent and draw $drawn with the eye $eye',
      async ({ search, sent, cards }) => {
        const { container, searches, hooks } = renderUnpagedDiscoverPage(
          page,
          { body, search },
        );

        await waitFor(() => expect(posterCards(container)).toEqual(cards));
        await (await hooks)();

        expect(searches.map(ignoreWatchedOf)).toEqual(sent);
      },
    );

    it(
      `should send ignore_watched ${
        JSON.stringify(ignoreWatched.picked)
      } in turn and draw only ${unwatched} once Hide watched is picked`,
      async () => {
        stubClientRects();
        const { container, searches, hooks } = renderUnpagedDiscoverPage(page, {
          body,
        });
        await waitFor(() => expect(posterGridCells(container)).toHaveLength(2));
        await openMenuByClick('Filters', 'Filters');

        await pickMenuRadio('Hide watched');
        await (await hooks)();

        expect(searches.map(ignoreWatchedOf)).toEqual(ignoreWatched.picked);
        expect(posterCardNames(container)).toEqual([unwatched]);
      },
    );

    it.each(
      [
        { eye: 'off', search: '' },
        { eye: 'at hide', search: '?hide=released' },
      ] as const,
    )(
      'should show the empty box when the list is empty with the eye $eye',
      async ({ search }) => {
        renderUnpagedDiscoverPage(page, { body: [], search });

        expect(await screen.findByText(emptyText)).toBeVisible();
      },
    );

    it('should say that nothing matches the filters when a hide empties the list', async () => {
      renderUnpagedDiscoverPage(page, { body, search: '?hide=released' });

      expect(await screen.findByText('Nothing matches these filters.'))
        .toBeVisible();
      expect(screen.queryByText(emptyText)).toBeNull();
    });

    it('should show the error box, whose retry reads the list again', async () => {
      followNavigations(page.path);
      failOnce(page.url);
      const { container } = renderComponent(page.component, {
        props: { view: page.view },
      });

      await userEvent.click(
        await screen.findByRole('button', { name: 'Retry' }),
      );

      await waitFor(() => expect(posterCardNames(container)).toEqual(retried));
    });
  });
}
