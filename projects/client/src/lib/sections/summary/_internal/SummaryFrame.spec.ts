import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { COMPLETE_PROGRESS } from '$mocks/data/comments/COMPLETE_PROGRESS.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { AIRED } from '$mocks/data/media-actions/AIRED.ts';
import { HERETIC_ACTIONS_TARGET } from '$mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { SILO_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_COMMENTS_URL } from '$mocks/data/shows/SILO_COMMENTS_URL.ts';
import { HERETIC_LISTS_BY_TYPE } from '$mocks/data/summary/movies/heretic/HERETIC_LISTS_BY_TYPE.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticStatsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticStatsMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { HERETIC_PEOPLE_GROUPS } from '$mocks/data/summary/movies/heretic/HERETIC_PEOPLE_GROUPS.ts';
import { MATRIX_ACTIONS_TARGET } from '$mocks/data/media-actions/MATRIX_ACTIONS_TARGET.ts';
import { SILO_SEASON_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_SEASON_ACTIONS_TARGET.ts';
import { SILO_SEASON_PEOPLE_GROUPS } from '$mocks/data/summary/seasons/silo/SILO_SEASON_PEOPLE_GROUPS.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { MOVIE_PATH } from '$mocks/data/navigation/MOVIE_PATH.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '$mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { expectAllCommentsLinks } from '$test/beds/summary/expectAllCommentsLinks.ts';
import { expectSmallPhoneCorner } from '$test/beds/summary/expectSmallPhoneCorner.ts';
import { ratingCornerNames } from '$test/beds/summary/ratingCornerNames.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { paragraphSnippet } from '$test/beds/text/paragraphSnippet.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import SummaryFrame from './SummaryFrame.svelte';
import type { SummaryFrameProps } from './SummaryFrameProps.ts';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const FRAME: SummaryFrameProps = {
  media: HERETIC_ACTIONS_TARGET,
  pageTitle: 'Heretic (2024)',
  hero: {
    backdrop: MovieHereticMappedMock.cover.url.full,
    title: MovieHereticMappedMock.title,
    year: MovieHereticMappedMock.year,
  },
  poster: {
    src: MovieHereticMappedMock.poster.url.thumb,
    title: MovieHereticMappedMock.title,
  },
  stats: MovieHereticStatsMappedMock,
  ratings: { rating: undefined, earliestReleaseDate: AIRED },
  overview: { overview: MovieHereticMappedMock.overview },
  links: [],
  people: { kind: 'empty' },
  lists: { status: LOADING_STATUS, count: undefined },
  comments: { status: { kind: 'empty' }, target: HERETIC_ADDRESS },
};

function renderFrame(props: Partial<SummaryFrameProps> = {}) {
  setLayout('desktop');
  return renderComponent(SummaryFrame, { props: { ...FRAME, ...props } });
}

const sectionIds = (container: HTMLElement) =>
  [...container.querySelectorAll('section[id]')].map(({ id }) => id);

describe('component: SummaryFrame', () => {
  describe('the info column', () => {
    it('should follow the overview with the people, the comments, then the lists', async () => {
      const { container } = renderFrame();

      expect(await screen.findByRole('link', { name: 'People' }))
        .toHaveAttribute('href', '#people');
      expect(sectionIds(container)).toEqual([
        'overview',
        'people',
        'comments',
        'lists',
      ]);
    });

    // Given in reverse, so only the anchors can put them in page order.
    it('should place each extra section right after the one it names', async () => {
      const { container } = renderFrame({
        extra: [
          {
            id: 'seasons',
            label: 'Seasons',
            content: paragraphSnippet('The seasons'),
            after: 'people',
          },
          {
            id: 'recent-episodes',
            label: 'Recent Episodes',
            content: paragraphSnippet('The recent episodes'),
            after: 'overview',
          },
        ],
      });

      expect(await screen.findByRole('link', { name: 'Seasons' }))
        .toHaveAttribute('href', '#seasons');
      expect(sectionIds(container)).toEqual([
        'overview',
        'recent-episodes',
        'people',
        'seasons',
        'comments',
        'lists',
      ]);
    });

    it('should count the comments and the lists of every type in the sidebar, the lists linked to the page of every type too', async () => {
      renderFrame({ lists: { ...FRAME.lists, count: 875 } });

      expect(await screen.findByRole('link', { name: '68 Comments' }))
        .toHaveAttribute('href', '#comments');
      expect(screen.getByRole('link', { name: '875 Lists' }))
        .toHaveAttribute('href', '#lists');
      expect(screen.getByRole('link', { name: 'See all lists' }))
        .toHaveAttribute('href', '/movies/heretic-2024/lists/all');
    });

    it("should name the lists entry Lists, with no count, until the lists' count is known", async () => {
      renderFrame();

      expect(await screen.findByRole('link', { name: 'Lists' }))
        .toHaveAttribute('href', '#lists');
      expect(screen.queryByRole('link', { name: '14,650 Lists' })).toBeNull();
    });

    it('should count a single list in the singular', async () => {
      renderFrame({ lists: { ...FRAME.lists, count: 1 } });

      expect(await screen.findByRole('link', { name: '1 List' }))
        .toHaveAttribute('href', '#lists');
    });

    it('should count a single comment in the singular', async () => {
      renderFrame({ stats: { ...MovieHereticStatsMappedMock, comments: 1 } });

      expect(await screen.findByRole('link', { name: '1 Comment' }))
        .toHaveAttribute('href', '#comments');
    });

    it('should show the lists of the default type under #lists', async () => {
      renderFrame({
        lists: {
          ...FRAME.lists,
          status: { kind: 'ready', data: HERETIC_LISTS_BY_TYPE },
        },
      });
      const block = await screen.findByRole('region', {
        name: 'Popular Lists',
      });

      const names = await within(block).findAllByRole('heading', { level: 3 });

      expect(block.closest('section#lists')).not.toBeNull();
      expect(names.map(({ textContent }) => textContent?.trim())).toEqual([
        'Official list',
      ]);
    });

    it('should drop the lists block and its sidebar entry when no list holds the title', async () => {
      const { container } = renderFrame({
        lists: {
          ...FRAME.lists,
          status: { kind: 'empty' },
        },
      });

      expect(await screen.findByRole('link', { name: 'People' }))
        .toHaveAttribute('href', '#people');
      expect(sectionIds(container)).toEqual(['overview', 'people', 'comments']);
      expect(screen.queryByRole('link', { name: /Lists$/ })).toBeNull();
      expect(screen.queryByRole('link', { name: 'See all lists' })).toBeNull();
      expect(screen.queryByRole('region', { name: 'Popular Lists' }))
        .toBeNull();
    });
  });

  describe('the overview', () => {
    it('should show any non-empty overview, TBD included', async () => {
      renderFrame({ overview: { overview: 'TBD' } });

      expect(await screen.findByText('TBD')).toBeInTheDocument();
    });

    it('should leave out an empty overview', async () => {
      const { container } = renderFrame({ overview: { overview: '' } });
      await screen.findByRole('link', { name: 'Overview' });

      expect(container.querySelector('#overview')).not.toBeNull();
      expect(container.querySelector('#overview .trakt-clamped-text'))
        .toBeNull();
    });
  });

  describe('the people', () => {
    const READY: SummaryFrameProps['people'] = {
      kind: 'ready',
      data: HERETIC_PEOPLE_GROUPS,
    };

    it('should link the header and the sidebar to the page of all people, the sidebar with no Department', async () => {
      openAt(`${MOVIE_PATH}?department=directing`);
      renderFrame({ people: READY });

      const entry = await screen.findByRole('link', { name: 'People' });

      expect(entry).toHaveAttribute('href', '#people');
      expect(hrefsOf('All people').toSorted()).toEqual([
        '/movies/heretic-2024/people',
        '/movies/heretic-2024/people?department=directing',
      ]);
    });

    it.each([
      { name: 'they load', people: LOADING_STATUS },
      { name: 'they have failed', people: FAILED_STATUS },
      { name: 'the title has nobody', people: EMPTY_STATUS },
    ])('should link neither while $name', async ({ people }) => {
      renderFrame({ people });

      expect(await screen.findByRole('link', { name: 'People' }))
        .toHaveAttribute('href', '#people');
      expect(screen.queryByRole('link', { name: 'All people' })).toBeNull();
    });

    it("should link a season's people from its show, and all of them to its own page", async () => {
      openAt('/shows/silo/seasons/1');
      renderFrame({
        media: SILO_SEASON_ACTIONS_TARGET,
        people: { kind: 'ready', data: SILO_SEASON_PEOPLE_GROUPS },
        comments: { status: EMPTY_STATUS, target: SILO_SEASON_ADDRESS },
      });

      expect(await screen.findByRole('link', { name: 'Rebecca Ferguson' }))
        .toHaveAttribute(
          'href',
          '/people/rebecca-ferguson?show=180770&department=acting',
        );
      expect(hrefsOf('All people')).toEqual([
        '/shows/silo/seasons/1/people',
        '/shows/silo/seasons/1/people',
      ]);
    });

    it("should start the next title's row at its first card", async () => {
      openAt(MOVIE_PATH);
      const { rerender } = renderFrame({ people: READY });
      const row = await screen.findByRole('list', { name: 'Actors: Cast' });
      row.scrollLeft = 400;

      await rerender({
        ...FRAME,
        media: MATRIX_ACTIONS_TARGET,
        people: READY,
      });

      expect(screen.getByRole('list', { name: 'Actors: Cast' }).scrollLeft)
        .toBe(0);
    });
  });

  describe("the links to all of the title's comments", () => {
    const READY: SectionStatus<number> = { kind: 'ready', data: 81 };

    const block = () => screen.findByRole('region', { name: 'Comments' });

    const renderComments = (status: SectionStatus<number>) =>
      renderFrame({ comments: { status, target: HERETIC_ADDRESS } });

    const expectBothLinks = () =>
      expectAllCommentsLinks({
        name: 'All 81 comments',
        path: '/movies/heretic-2024',
      });

    it.each([
      { name: 'the stats load', status: LOADING_STATUS },
      { name: 'the stats have failed', status: FAILED_STATUS },
      { name: 'the title has no comments', status: EMPTY_STATUS },
    ])('should show neither while $name', async ({ status }) => {
      renderComments(status);
      await block();

      expect(
        screen.queryByRole('link', { name: /^(All|See all) .*comments?$/ }),
      )
        .toBeNull();
      expect(screen.getByRole('link', { name: '68 Comments' }))
        .toHaveAttribute('href', '#comments');
    });

    it.each([
      {
        name: 'no comment is in the language picked',
        search: '?language=de',
        text: /^No comments in German yet\./,
      },
      {
        name: 'no language has a comment',
        search: '?language=all',
        text: 'No comments yet.',
      },
    ])(
      'should show both, with no language, while $name',
      async ({ search, text }) => {
        openAt(`${MOVIE_PATH}${search}`);
        recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
        renderComments(READY);

        await within(await block()).findByText(text);

        await expectBothLinks();
      },
    );

    it('should show both after the comments have failed', async () => {
      openAt(MOVIE_PATH);
      server.use(http.get(HERETIC_COMMENTS_LIKES_URL, notFound));
      renderComments(READY);

      await within(await block()).findByRole('button', { name: 'Retry' });

      await expectBothLinks();
    });

    it('should show both while the comments and then a pick are read, and once they are ready', async () => {
      stubClientRects();
      followNavigations(MOVIE_PATH);
      const likes = holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
      });
      const newest = holdRequest({
        method: 'get',
        url: `${HERETIC_COMMENTS_URL}/newest`,
      });
      renderComments(READY);
      await likes.requested;

      expect(screen.queryByRole('article')).toBeNull();
      await expectBothLinks();

      likes.release();
      await screen.findAllByRole('article');
      await expectBothLinks();

      await openMenuByClick('Filter: Popular', 'Filter');
      await pickMenuRadio('Recent');
      await newest.requested;
      expect(screen.queryByRole('article')).toBeNull();
      await expectBothLinks();
      newest.release();
    });
  });

  describe('the posters', () => {
    it('should link both posters to the same page', async () => {
      const { container } = renderFrame({
        poster: { ...FRAME.poster, href: '/shows/silo' },
      });

      await screen.findByRole('link', { name: 'People' });

      expect(container.querySelector('.hero-mobile-poster a'))
        .toHaveAttribute('href', '/shows/silo');
      expect(container.querySelector('a.sidebar-poster'))
        .toHaveAttribute('href', '/shows/silo');
    });

    it('should name both poster links while the placeholder shows', async () => {
      const { container } = renderFrame({
        poster: {
          ...FRAME.poster,
          src: PLACEHOLDERS.poster,
          href: '/shows/silo',
        },
      });

      await screen.findByRole('link', { name: 'People' });

      expect(container.querySelector('.hero-mobile-poster a'))
        .toHaveAccessibleName('"Heretic" poster');
      expect(container.querySelector('a.sidebar-poster'))
        .toHaveAccessibleName('"Heretic" poster');
    });

    it('should name both posters and their links plain Poster when the title is empty', async () => {
      renderFrame({
        poster: { ...FRAME.poster, title: '', href: '/shows/silo' },
      });

      await screen.findByRole('link', { name: 'People' });

      expect(screen.getAllByRole('link', { name: 'Poster' })).toHaveLength(2);
      expect(screen.getAllByRole('img', { name: 'Poster' })).toHaveLength(2);
    });

    it('should load the sidebar poster eagerly and the phone poster lazily', async () => {
      const { container } = renderFrame();

      await screen.findByRole('link', { name: 'People' });

      expect(container.querySelector('.sidebar-poster img.image'))
        .toHaveAttribute('loading', 'eager');
      expect(container.querySelector('.hero-mobile-poster img.image'))
        .toHaveAttribute('loading', 'lazy');
    });

    it("should rate the page's Target in both poster corners", async () => {
      renderFrame();

      await waitFor(() =>
        expect(ratingCornerNames()).toEqual([
          'Your rating: 10',
          'Your rating: 10',
        ])
      );
    });

    it('should draw the small rating corner on the phone poster alone', async () => {
      renderFrame();

      await expectSmallPhoneCorner();
    });
  });

  // A detail page keeps its title and shade above the ratings bar, and no toolbar band.
  it('should keep the detail frame: a rated hero, no band and the Lists entry on its anchor', async () => {
    const { container } = renderFrame();

    await screen.findByRole('link', { name: 'People' });

    expect(container.querySelector('.trakt-summary-hero'))
      .toHaveClass('has-ratings');
    expect(container.querySelector('#info-wrapper'))
      .not.toHaveClass('has-band');
    expect(screen.getByRole('link', { name: 'Lists' }))
      .toHaveAttribute('href', '#lists');
  });

  it('should follow one progress in the history button and the comments', async () => {
    openAt('/shows/silo');
    recordSearches(`${SILO_COMMENTS_URL}/likes`, [
      commentResponse({ id: 1, variant: 'spoiler' }),
    ]);
    renderFrame({
      media: SILO_ACTIONS_TARGET,
      progress: COMPLETE_PROGRESS,
      comments: {
        status: { kind: 'ready', data: 1 },
        target: SILO_ADDRESS,
      },
    });

    const card = await screen.findByRole('article');

    expect(await screen.findByRole('button', { name: /^100% watched/ }))
      .toBeInTheDocument();
    expect(card.querySelector('.spoiler-content')).not.toHaveAttribute('inert');
  });

  describe('the related titles', () => {
    it("should head them with the page's Target", async () => {
      renderFrame({
        related: {
          kind: 'ready',
          data: [{ type: 'movie', movie: MovieMatrixMappedMock }],
        },
      });

      expect(
        await screen.findByRole('region', {
          name: 'If you like Heretic, check out...',
        }),
      ).toBeVisible();
    });

    it('should leave them out when the page has none', async () => {
      renderFrame();
      await screen.findByRole('link', { name: 'People' });
      await waitNegativeClaim();

      expect(screen.queryByRole('region', { name: /^If you like/ }))
        .toBeNull();
    });
  });
});
