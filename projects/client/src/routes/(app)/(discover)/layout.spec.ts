import { mapToAuthData } from '$lib/features/auth/mapToAuthData.ts';
import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { screen } from '@testing-library/svelte';
import type { ComponentProps } from 'svelte';
import { describe, expect, it } from 'vitest';
import DiscoverLayout from './+layout.svelte';
import { load, ssr } from './+layout.ts';

type View = ComponentProps<typeof DiscoverLayout>['data']['view'];

const RECOMMENDATIONS_LINE = 'Recommendations from the Trakt community.';

const BOX_OFFICE_LINE =
  'Top 10 grossing movies in the U.S. box office last weekend. Updated every Monday morning.';

// The parent layouts' data, which this layout never reads, beside the view.
const propsFor = (view: View) => ({
  data: { auth: mapToAuthData(null), queryClient: createQueryClient(), view },
  params: {},
  children: glyphSnippet,
});

describe('load: discover layout', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it.each(
    [
      ['/(app)/(discover)/shows/trending', { type: 'show', kind: 'trending' }],
      ['/(app)/(discover)/shows/popular', { type: 'show', kind: 'popular' }],
      ['/(app)/(discover)/shows/anticipated', {
        type: 'show',
        kind: 'anticipated',
      }],
      ['/(app)/(discover)/movies/trending', {
        type: 'movie',
        kind: 'trending',
      }],
      ['/(app)/(discover)/movies/popular', { type: 'movie', kind: 'popular' }],
      ['/(app)/(discover)/movies/anticipated', {
        type: 'movie',
        kind: 'anticipated',
      }],
      ['/(app)/(discover)/shows/recommendations', {
        type: 'show',
        kind: 'recommendations',
      }],
      ['/(app)/(discover)/movies/recommendations', {
        type: 'movie',
        kind: 'recommendations',
      }],
      ['/(app)/(discover)/movies/boxoffice', {
        type: 'movie',
        kind: 'boxoffice',
      }],
    ] as const,
  )('should read %s as the view %j', async (routeId, view) => {
    const { event } = mockLoadEvent({ load, params: {}, routeId });

    expect(await load(event)).toEqual({ view });
  });

  it.each(
    [
      ['/(app)/(discover)/shows/watched/[period=discoverPeriod]', {
        type: 'show',
        kind: 'watched',
        period: 'daily',
      }],
      ['/(app)/(discover)/shows/favorited/[period=discoverPeriod]', {
        type: 'show',
        kind: 'favorited',
        period: 'weekly',
      }],
      ['/(app)/(discover)/movies/watched/[period=discoverPeriod]', {
        type: 'movie',
        kind: 'watched',
        period: 'monthly',
      }],
      ['/(app)/(discover)/movies/favorited/[period=discoverPeriod]', {
        type: 'movie',
        kind: 'favorited',
        period: 'all',
      }],
    ] as const,
  )('should read %s as the view %j', async (routeId, view) => {
    const { event } = mockLoadEvent({
      load,
      params: { period: view.period },
      routeId,
    });

    expect(await load(event)).toEqual({ view });
  });

  it('should raise a 404 for a period route with no period', async () => {
    const { event } = mockLoadEvent({
      load,
      params: {},
      routeId: '/(app)/(discover)/shows/watched/[period=discoverPeriod]',
    });

    expect(await httpErrorStatus(async () => load(event))).toBe(404);
  });

  it("should raise a 404 for the group's own route", async () => {
    const { event } = mockLoadEvent({
      load,
      params: {},
      routeId: '/(app)/(discover)',
    });

    expect(await httpErrorStatus(async () => load(event))).toBe(404);
  });
});

describe('component: discover layout', () => {
  it('should render its children after the page', () => {
    const { container } = renderComponent(DiscoverLayout, {
      props: propsFor({ type: 'movie', kind: 'trending' }),
    });
    const page = assertDefined(container.querySelector('.trakt-sidenav-frame'));
    const glyph = assertDefined(
      container.querySelector<SVGElement>('svg.glyph'),
    );

    expect(follows(page, glyph)).toBe(true);
    expect(page).not.toContainElement(glyph);
  });

  it('should keep its page on a move between lists', async () => {
    const { rerender } = renderComponent(DiscoverLayout, {
      props: propsFor({ type: 'movie', kind: 'trending' }),
    });
    const heading = screen.getByRole('heading', { level: 1 });

    await rerender(propsFor({ type: 'movie', kind: 'popular' }));

    expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
    expect(document.title).toBe('Popular movies · Trakt Classic');
  });

  it('should keep its page on a move between periods, describing the new one', async () => {
    const { rerender } = renderComponent(DiscoverLayout, {
      props: propsFor({ type: 'show', kind: 'favorited', period: 'weekly' }),
    });
    const heading = screen.getByRole('heading', { level: 1 });

    await rerender(
      propsFor({ type: 'show', kind: 'favorited', period: 'monthly' }),
    );

    expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'The most favorited shows for the last 30 days.',
    );
  });

  it.each(
    [
      {
        view: { type: 'show', kind: 'recommendations' },
        page: 'recommendations',
        line: RECOMMENDATIONS_LINE,
        title: 'Recommended shows',
      },
      {
        view: { type: 'movie', kind: 'recommendations' },
        page: 'recommendations',
        line: RECOMMENDATIONS_LINE,
        title: 'Recommended movies',
      },
      {
        view: { type: 'movie', kind: 'boxoffice' },
        page: 'box office',
        line: BOX_OFFICE_LINE,
        title: 'Weekend Box Office',
      },
    ] as const,
  )(
    'should mount the $page page once for the $view.type $view.kind',
    ({ view, line, title }) => {
      renderComponent(DiscoverLayout, { props: propsFor(view) });

      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
        line,
      );
      expect(document.title).toBe(`${title} · Trakt Classic`);
    },
  );

  it('should keep its page on a move between the recommendations of either type', async () => {
    const { rerender } = renderComponent(DiscoverLayout, {
      props: propsFor({ type: 'show', kind: 'recommendations' }),
    });
    const heading = screen.getByRole('heading', { level: 1 });

    await rerender(propsFor({ type: 'movie', kind: 'recommendations' }));

    expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
    expect(document.title).toBe('Recommended movies · Trakt Classic');
  });

  it('should swap the paged page for the recommendations page on a move between them', async () => {
    const { rerender } = renderComponent(DiscoverLayout, {
      props: propsFor({ type: 'movie', kind: 'trending' }),
    });

    await rerender(propsFor({ type: 'movie', kind: 'recommendations' }));

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      RECOMMENDATIONS_LINE,
    );
  });
});
