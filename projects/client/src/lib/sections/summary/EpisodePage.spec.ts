import { expectAllCommentsLinks } from '$test/beds/summary/expectAllCommentsLinks.ts';
import { expectCommentsAtOwnPath } from '$test/beds/summary/expectCommentsAtOwnPath.ts';
import { SILO_EPISODE_COMMENTS_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { expectOverviewHeading } from '$test/beds/summary/expectOverviewHeading.ts';
import { expectSidebarListsCount } from '$test/beds/summary/expectSidebarListsCount.ts';
import { SILO_EPISODE_ALL_LISTS_URL } from '$mocks/data/shows/SILO_EPISODE_ALL_LISTS_URL.ts';
import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { SILO_EPISODE_SUMMARY_URL } from '$mocks/data/shows/SILO_EPISODE_SUMMARY_URL.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { SILO_SEASONS_URL } from '$mocks/data/shows/SILO_SEASONS_URL.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { SILO_SEASON_ONE_EPISODES_URL } from '$mocks/data/shows/SILO_SEASON_ONE_EPISODES_URL.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { EpisodeSiloPeopleMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { tabTexts } from '$test/beds/dom/tabTexts.ts';
import { expectTagAfterBreadcrumb } from '$test/beds/summary/expectTagAfterBreadcrumb.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { ratingCornerNames } from '$test/beds/summary/ratingCornerNames.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import type { EpisodeResponse } from '@trakt/api';
import { screen, waitFor, within } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import EpisodePage from './EpisodePage.svelte';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function serveEpisode(body: EpisodeResponse) {
  server.use(http.get(SILO_EPISODE_SUMMARY_URL, () => HttpResponse.json(body)));
}

function findSwitcher() {
  return screen.findByRole('navigation', { name: 'Episode' });
}

function renderPage(props = SILO_EPISODE_PARAMS) {
  setLayout('desktop');
  return renderComponent(EpisodePage, { props });
}

describe('component: EpisodePage', () => {
  describe('the document title', () => {
    it('should name the show, the episode number and its title in quotes', async () => {
      renderPage();

      await waitFor(() =>
        expect(document.title).toBe('Silo 1x01 "Freedom Day" · Trakt Classic')
      );
    });

    it('should drop the quotes for an untitled episode', async () => {
      serveEpisode({ ...EpisodeSiloResponseMock, title: null });
      renderPage();

      await waitFor(() =>
        expect(document.title).toBe('Silo 1x01 · Trakt Classic')
      );
    });
  });

  it('should name its Overview, with no heading level skipped', async () => {
    renderPage();

    await expectOverviewHeading();
  });

  describe('the hero', () => {
    it("should title the page with the episode number, its title, the year it first aired and the show's certification", async () => {
      renderPage();

      const heading = await screen.findByRole('heading', { level: 1 });

      expect(heading).toHaveTextContent(/^1x01 Freedom Day 2023TV-MA$/);
      expect(heading).toHaveAttribute('data-variant', 'episode');
      expect(heading.querySelector('.trakt-certification')).not.toBeNull();
    });

    it('should lead the breadcrumb with the show, then the season', async () => {
      renderPage();

      const crumb = await findBreadcrumb();

      expect(within(crumb).getByRole('link', { name: 'Silo' }))
        .toHaveAttribute('href', '/shows/silo');
      expect(within(crumb).getByRole('link', { name: 'Season 1' }))
        .toHaveAttribute('href', '/shows/silo/seasons/1');
      expect(crumb).toHaveTextContent(/^Silo\s?\/\s?Season 1$/);
      expect(crumb.querySelector('[aria-current]')).toBeNull();
    });

    it('should tag a premiere after the breadcrumb, in its bar', async () => {
      renderPage();

      expectTagAfterBreadcrumb(await findBreadcrumb(), 'Series Premiere');
    });

    it('should tag no regular episode', async () => {
      serveEpisode({ ...EpisodeSiloResponseMock, episode_type: 'standard' });
      renderPage();

      await findBreadcrumb();

      expect(screen.queryByText('Series Premiere')).toBeNull();
    });

    it('should draw the screenshot behind the title', async () => {
      const { container } = renderPage();

      await screen.findByRole('heading', { level: 1 });

      expect(container.querySelector('.trakt-summary-hero img'))
        .toHaveAttribute('src', EpisodeSiloMappedMock.cover.url.full);
    });

    it('should rate this episode in the ratings bar', async () => {
      renderPage();

      expect(
        await screen.findByRole('button', {
          name: 'Rate this episode What did you think?',
        }),
      ).toBeVisible();
    });

    it('should keep the heart out before the episode is out', async () => {
      serveEpisode({
        ...EpisodeSiloResponseMock,
        effective_release_date: '2999-05-01T01:00:00.000Z',
      });
      const { container, userLoaded } = renderPage();
      await userLoaded;
      await screen.findByRole('button', { name: /^Rate this episode/ });
      await waitNegativeClaim();

      expect(
        container.querySelector('.ratings-community')?.matches(
          ':not(:has(*))',
        ),
      ).toBe(true);
    });

    it('should show the heart once the episode is out', async () => {
      renderPage();

      expect(await screen.findByText('7.2K votes')).toBeVisible();
    });
  });

  describe('the info column', () => {
    it("should count every list holding the episode in the sidebar, its icon on the page of every type, and link the block to the shown type's page", () =>
      expectSidebarListsCount({
        allListsUrl: SILO_EPISODE_ALL_LISTS_URL,
        path: '/shows/silo/seasons/1/episodes/1',
        renderPage,
      }));

    it("should link the episode's comments page from its comments block and from the sidebar", async () => {
      renderPage();

      await expectAllCommentsLinks({
        name: 'All 102 comments',
        path: '/shows/silo/seasons/1/episodes/1',
      });
    });

    it("should read the comments at the page's own address, not at the entry's slug", () =>
      expectCommentsAtOwnPath({
        slug: SILO_EPISODE_PARAMS.slug,
        commentsUrl: SILO_EPISODE_COMMENTS_URL,
        renderPage: (slug) => renderPage({ ...SILO_EPISODE_PARAMS, slug }),
      }));

    it("should link the season's poster to the season", async () => {
      const { container } = renderPage();
      const poster = ShowSiloSeasonsMappedMock.at(0)?.poster?.url.thumb;

      await waitFor(() =>
        expect(container.querySelector(`a.sidebar-poster img[src="${poster}"]`))
          .not.toBeNull()
      );
      expect(container.querySelector('a.sidebar-poster'))
        .toHaveAttribute('href', '/shows/silo/seasons/1');
    });

    it('should link the episode on IMDb and on TMDB under its show', async () => {
      renderPage();

      expect(await screen.findByRole('link', { name: 'IMDb' }))
        .toHaveAttribute('href', 'https://www.imdb.com/title/tt14693272');
      expect(screen.getByRole('link', { name: 'TMDB' })).toHaveAttribute(
        'href',
        'https://www.themoviedb.org/tv/125988/season/1/episode/1',
      );
    });

    it('should show the overview beside the stats rows', async () => {
      renderPage();

      expect(await screen.findByText(EpisodeSiloResponseMock.overview ?? ''))
        .toBeInTheDocument();
      expect(screen.getByText('Runtime')).toBeInTheDocument();
    });

    it('should offer history and watchlist, and no favorite', async () => {
      renderPage();

      expect(await screen.findByRole('button', { name: /^Add to history/ }))
        .toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Add to watchlist/ }))
        .toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /favorite/i })).toBeNull();
    });

    it('should show the Season Regulars, selected, then the Guest Stars', async () => {
      const { cast, guestStars } = EpisodeSiloPeopleMappedMock;
      renderPage();

      const block = await screen.findByRole('region', { name: 'Actors' });

      expect(await within(block).findByRole('tab', { selected: true }))
        .toHaveTextContent(`Season Regulars ${cast.length}`);
      expect(tabTexts(block)).toEqual([
        `Season Regulars ${cast.length}`,
        `Guest Stars ${guestStars.length}`,
      ]);
    });
  });

  describe('the season poster', () => {
    it("should keep the episode's corners on the show's poster when the seasons fail", async () => {
      const showPoster =
        `a.sidebar-poster img[src="${ShowSiloMappedMock.poster.url.thumb}"]`;
      server.use(http.get(SILO_SEASONS_URL, notFound));
      const { container, userLoaded } = renderPage();
      await userLoaded;
      await waitFor(() =>
        expect(container.querySelector(showPoster)).not.toBeNull()
      );

      await waitFor(() =>
        expect(ratingCornerNames()).toEqual([
          'Your rating: 10',
          'Your rating: 10',
        ])
      );
    });
  });

  describe('the episode switcher', () => {
    it("should list the season's episodes by number, marking this one", async () => {
      renderPage();
      const switcher = await findSwitcher();

      await waitFor(() =>
        expect(
          within(switcher).getAllByRole('link').map((link) =>
            link.textContent?.trim()
          ),
        ).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'])
      );
      expect(within(switcher).getByRole('link', { current: 'page' }))
        .toHaveTextContent('1');
      expect(within(switcher).getByRole('link', { name: '2' }))
        .toHaveAttribute('href', '/shows/silo/seasons/1/episodes/2');
    });

    it("should show its label while the season's episodes load", async () => {
      const episodes = holdRequest({
        method: 'get',
        url: SILO_SEASON_ONE_EPISODES_URL,
      });
      renderPage();
      await episodes.requested;

      const switcher = await findSwitcher();

      expect(switcher).toHaveTextContent(/^Episode$/);
      expect(within(switcher).queryAllByRole('link')).toHaveLength(0);
    });
  });

  describe('the neighbour links', () => {
    it('should link the next episode, and no previous one before 1x01', async () => {
      renderPage();

      const next = await screen.findByRole('link', { name: 'Next episode' });

      expect(next).toHaveAttribute('href', '/shows/silo/seasons/1/episodes/2');
      expect(next).toHaveAttribute('rel', 'next');
      expect(screen.queryByRole('link', { name: 'Previous episode' }))
        .toBeNull();
    });
  });
});
