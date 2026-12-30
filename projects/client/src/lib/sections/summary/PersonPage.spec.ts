import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { DAVID_KEIGHLEY_MOVIE_CREDITS_URL } from '$mocks/data/people/DAVID_KEIGHLEY_MOVIE_CREDITS_URL.ts';
import { MATT_DAMON_KNOWN_FOR_URL } from '$mocks/data/people/MATT_DAMON_KNOWN_FOR_URL.ts';
import { MATT_DAMON_MOVIE_CREDITS_URL } from '$mocks/data/people/MATT_DAMON_MOVIE_CREDITS_URL.ts';
import { MATT_DAMON_SHOW_CREDITS_URL } from '$mocks/data/people/MATT_DAMON_SHOW_CREDITS_URL.ts';
import { MATT_DAMON_SUMMARY_URL } from '$mocks/data/people/MATT_DAMON_SUMMARY_URL.ts';
import { MattDamonResponseMock } from '$mocks/data/people/response/MattDamonResponseMock.ts';
import { MattDamonShowCreditsResponseMock } from '$mocks/data/people/response/MattDamonShowCreditsResponseMock.ts';
import { THE_ODYSSEY_RESPONSE } from '$mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import { PeopleEmptyResponseMock } from '$mocks/data/summary/response/PeopleEmptyResponseMock.ts';
import { RATED_MOVIES_URL } from '$mocks/data/users/RATED_MOVIES_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { noContent } from '$mocks/noContent.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { applyTerm } from '$test/beds/forms/applyTerm.ts';
import { serveMoviePlays } from '$test/beds/media-actions/serveMoviePlays.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { expectEscapeClosesPanel } from '$test/beds/subnav/expectEscapeClosesPanel.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { startNavigation } from '$test/beds/url/startNavigation.ts';
import { controlViewport } from '$test/beds/viewport/controlViewport.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { PersonResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import PersonPage from './PersonPage.svelte';

const MATT = 'matt-damon';
const DAVID = 'david-keighley';
const MICKEY = 'mickey-shilowich';
const JANE = 'jane-doe';

const ODYSSEY_ID = THE_ODYSSEY_RESPONSE.ids.trakt;
const FROM_ODYSSEY = `?movie=${ODYSSEY_ID}&department=acting` as const;

// Nothing is in view, so no scroll marks a sidebar entry.
controlViewport();

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

beforeEach(() => {
  setLayout('desktop');
  stubClientRects();
});

const serveMatt = (change: Partial<PersonResponse>) =>
  server.use(
    http.get(
      MATT_DAMON_SUMMARY_URL,
      () => HttpResponse.json({ ...MattDamonResponseMock, ...change }),
    ),
  );

type Search = Parameters<typeof followNavigations>[1];

async function renderPage(slug: string = MATT, search: Search = '') {
  followNavigations(resolve(`/people/${slug}`), search);
  const page = renderComponent(PersonPage, {
    props: { slug },
    factory: () => ({ waitForLateRequests: useWaitForLateRequests() }),
  });
  await screen.findByRole('heading', { level: 1 });
  const { waitForLateRequests } = await page.hooks;

  return {
    ...page,
    waitForLateRequests,
    // As the router moves: the URL and the slug together.
    moveTo: async (next: string, nextSearch: Search = '') => {
      await goto(resolve(`/people/${next}${nextSearch}`));
      await page.rerender({ slug: next });
    },
  };
}

async function renderSettled(slug?: string, search?: Search) {
  const page = await renderPage(slug, search);
  await page.waitForLateRequests();

  return page;
}

const personName = () =>
  screen.getByRole('heading', { level: 1 }).textContent.trim();
const bar = () => screen.queryByRole('navigation', { name: 'Breadcrumb' });
const roleTag = () => document.querySelector('.hero-bar .trakt-hero-tag');
const backdrop = () =>
  document.querySelector('.trakt-backdrop-image')?.getAttribute('src');
const anchors = () =>
  [...document.querySelectorAll('.sidebar-section-link')].map((link) => [
    link.textContent?.trim(),
    link.getAttribute('href'),
  ]);
const headings = () =>
  screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) =>
    textContent?.trim()
  );
const credits = () => screen.queryByRole('region', { name: /^Credits/ });
const creditTitles = () =>
  [...document.querySelectorAll('.trakt-credit-row .credit-title')].map((
    title,
  ) => title.textContent?.trim());
const episodeTags = () =>
  [...document.querySelectorAll('.trakt-credit-row')].map((row) =>
    row.querySelector('.trakt-outline-badge')?.textContent?.trim()
  );
const histogram = () =>
  screen.queryByRole('list', { name: 'Credits by period' });
// The share's percentage, then its counts.
const share = () =>
  queryCountStat('Watched')?.textContent.replace(/\s+/g, ' ').trim();
const watchedBox = () => document.querySelector('.trakt-watched-box');

const NO_SHOW_CREDITS = http.get(
  MATT_DAMON_SHOW_CREDITS_URL,
  () => HttpResponse.json(PeopleEmptyResponseMock),
);

// Years whose first step ends at 55 of the 60, from the newest year or the oldest.
const LONG_CREDITS = [2025, 2026, 2027]
  .flatMap((year) => Array.from({ length: year === 2026 ? 50 : 5 }, () => year))
  .map((year, index) => ({
    characters: ['Extra'],
    jobs: ['Producer'],
    movie: {
      ...THE_ODYSSEY_RESPONSE,
      title: `Title ${index + 1}`,
      year,
      ids: { trakt: index + 1, slug: `title-${index + 1}` },
    },
  }));

// The same movies as an actor and as a producer, so no pick shortens the list.
const serveLongCredits = () =>
  server.use(
    http.get(MATT_DAMON_MOVIE_CREDITS_URL, () =>
      HttpResponse.json({
        cast: LONG_CREDITS,
        crew: { production: LONG_CREDITS },
      })),
    NO_SHOW_CREDITS,
  );

describe('PersonPage', () => {
  describe('hero', () => {
    it('should show the title the reader came from, with the Department and the role', async () => {
      await renderSettled(MATT, FROM_ODYSSEY);

      const nav = bar();
      expect(nav).toHaveTextContent(/Acting\s*The Odyssey\s*\/\s*2026/);
      expect(
        within(nav ?? document.body).getAllByRole('link').map((link) =>
          link.getAttribute('href')
        ),
      ).toEqual(['/movies/the-odyssey-2026']);
      expect(within(nav ?? document.body).getByText('Acting'))
        .toHaveAttribute('aria-current', 'true');
      expect(roleTag()).toHaveTextContent('Odysseus');
      expect(backdrop()).toContain(`/movies/${ODYSSEY_ID}/`);
      expect(personName()).toBe('Matt Damon');
    });

    it.each<[string, Search]>([
      ['with no title in the URL', ''],
      ['for a title the person has no credit on', '?movie=1&department=acting'],
      ['for a value that is no id', '?movie=abc'],
    ])('should show the own fanart and no bar %s', async (_, search) => {
      await renderSettled(MATT, search);

      expect(bar()).toBeNull();
      expect(roleTag()).toBeNull();
      expect(backdrop()).toContain('/people/4696/');
    });

    it('should stay black, with no bar, while the credits of the title load', async () => {
      const { release } = holdRequest({
        method: 'get',
        url: MATT_DAMON_MOVIE_CREDITS_URL,
      });
      const { waitForLateRequests } = await renderPage(MATT, FROM_ODYSSEY);

      expect(bar()).toBeNull();
      expect(backdrop()).toBeUndefined();

      release();
      await waitForLateRequests();
      expect(backdrop()).toContain(`/movies/${ODYSSEY_ID}/`);
    });

    it('should show the own fanart when the credits of the title fail', async () => {
      failOnce(MATT_DAMON_MOVIE_CREDITS_URL);
      await renderSettled(MATT, FROM_ODYSSEY);

      expect(bar()).toBeNull();
      expect(backdrop()).toContain('/people/4696/');
    });

    it('should draw no picture for a person with no fanart', async () => {
      serveMatt({ images: { headshot: [], fanart: [] } });
      await renderSettled();

      expect(document.querySelector('.trakt-backdrop-image')).toBeNull();
    });

    it('should show no tag for a credit with no role', async () => {
      await renderSettled(MATT, '?movie=2786');

      expect(bar()).toHaveTextContent('Gone Baby Gone');
      expect(roleTag()).toBeNull();
    });

    it('should follow a Department picked in the Credits', async () => {
      await renderSettled(MATT, '?movie=90544');
      expect(bar()).toHaveTextContent(/^\s*Acting/);
      expect(roleTag()).toHaveTextContent('Steve Butler');

      await openMenuByClick('Department: Acting 6', 'Department');
      await pickMenuRadio('Production 2');

      await waitFor(() => expect(bar()).toHaveTextContent(/^\s*Production/));
      expect(roleTag()).not.toHaveTextContent('Steve Butler');
    });
  });

  describe('sections', () => {
    it('should name the page after the person and list its three sections', async () => {
      await renderSettled();

      expect(document.title).toBe('Matt Damon · Trakt Classic');
      expect(headings()).toEqual(['Biography', 'Known For', 'Credits']);
      expect(skippedHeadings()).toEqual([]);
      expect(anchors()).toEqual([
        ['Biography', '#biography'],
        ['Known For', '#known-for'],
        ['Credits', '#credits'],
      ]);
    });

    it('should show the facts, and lead a title in the biography to its page here', async () => {
      await renderSettled();
      const biography = document.getElementById('biography');

      expect(biography).toHaveTextContent(
        'BirthplaceBoston, Massachusetts, USA',
      );
      expect(screen.getByRole('link', { name: 'Good Will Hunting' }))
        .toHaveAttribute('href', '/movies/good-will-hunting-1997');
    });

    it('should keep the facts and the watched box, with no entry, without a biography', async () => {
      serveMatt({ biography: null });
      await renderSettled();

      expect(headings()).toEqual(['Known For', 'Credits']);
      expect(skippedHeadings()).toEqual([]);
      expect(anchors().map(([label]) => label)).toEqual([
        'Known For',
        'Credits',
      ]);
      expect(document.querySelector('.info-column'))
        .toHaveTextContent('BirthplaceBoston, Massachusetts, USA');
      expect(watchedBox()).toBeInTheDocument();
    });

    it.each(
      [
        { layout: 'desktop', place: '.sidebar-poster-frame' },
        { layout: 'mobile', place: '.trakt-summary-hero' },
      ] as const,
    )(
      'should name the headshot after the person on $layout',
      async ({ layout, place }) => {
        setLayout(layout);
        await renderSettled();

        expect(
          within(assertDefined(document.querySelector<HTMLElement>(place)))
            .getByRole('img', { name: 'Matt Damon headshot' }),
        ).toBeInTheDocument();
      },
    );

    it('should draw the figure for a person with no headshot', async () => {
      serveMatt({ images: { headshot: [], fanart: [] } });
      await renderSettled();

      expect(document.querySelector('.sidebar-poster-frame .has-figure'))
        .toBeInTheDocument();
    });

    it('should leave Known For out with no known-for title', async () => {
      server.use(
        http.get(MATT_DAMON_KNOWN_FOR_URL, noContent),
      );
      await renderSettled();

      expect(headings()).toEqual(['Biography', 'Credits']);
      expect(anchors()).not.toContainEqual(['Known For', '#known-for']);
      expect(creditTitles()).toHaveLength(6);
    });

    it('should offer Retry in Known For alone when only it fails', async () => {
      failOnce(MATT_DAMON_KNOWN_FOR_URL);
      const { waitForLateRequests } = await renderSettled();
      const section = screen.getByRole('region', { name: 'Known For' });

      expect(section).toHaveTextContent("Couldn't load this section.");
      expect(creditTitles()).toHaveLength(6);

      await userEvent.click(
        within(section).getByRole('button', { name: 'Retry' }),
      );
      await waitForLateRequests();
      expect(within(section).queryByRole('button', { name: 'Retry' }))
        .toBeNull();
    });

    it('should wait beside the headings while the credits load', async () => {
      const { release } = holdRequest({
        method: 'get',
        url: MATT_DAMON_SHOW_CREDITS_URL,
      });
      const { waitForLateRequests } = await renderPage();

      expect(anchors()).toHaveLength(3);
      expect(credits()).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByRole('region', { name: /^Known For/ }))
        .toHaveAttribute('aria-busy', 'true');
      expect(watchedBox()).toHaveTextContent(/^\s*Watched\s*$/);
      expect(histogram()).toBeNull();
      expect(screen.queryByRole('button', { name: /^Department/ })).toBeNull();
      expect(screen.getByRole('link', { name: 'IMDb' })).toBeInTheDocument();
      expect(document.getElementById('biography')).toHaveTextContent('Boston');

      release();
      await waitForLateRequests();
      expect(credits()).toHaveAttribute('aria-busy', 'false');
      expect(histogram()).toBeInTheDocument();
    });

    it('should leave the message under Credits alone when they fail, until Retry', async () => {
      failOnce(MATT_DAMON_MOVIE_CREDITS_URL);
      const { waitForLateRequests } = await renderSettled();

      expect(headings()).toEqual(['Biography', 'Credits']);
      expect(credits()).toHaveTextContent("Couldn't load this section.");
      expect(histogram()).toBeNull();
      expect(watchedBox()).toBeNull();
      expect(screen.queryByRole('button', { name: /^Department/ })).toBeNull();

      await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
      await waitForLateRequests();
      expect(headings()).toEqual(['Biography', 'Known For', 'Credits']);
      expect(creditTitles()).toHaveLength(6);
    });

    it('should show a person with one credit by one period and a list of one', async () => {
      await renderSettled(MICKEY);

      expect(personName()).toBe('Mickey Shilowich');
      expect(headings()).toEqual(['Credits']);
      expect(anchors()).toEqual([['Credits', '#credits']]);
      expect(buttonNames(histogram() ?? undefined))
        .toEqual(['2025–2029, 1 credit, 0 watched']);
      expect(creditTitles()).toEqual(['The Odyssey']);
      expect(credits()).toHaveTextContent('Infant Telemachus');
      expect(watchedBox()).toHaveTextContent('0 / 1 items');
    });

    it('should show a person with no credits by their hero and links', async () => {
      await renderSettled(JANE);

      expect(personName()).toBe('Jane Doe');
      expect(screen.queryByRole('heading', { name: 'Credits' })).toBeNull();
      expect(anchors()).not.toContainEqual(['Credits', '#credits']);
      expect(histogram()).toBeNull();
      expect(watchedBox()).toBeNull();
      expect(screen.getByRole('button', { name: 'Share' })).toBeInTheDocument();
    });

    it('should leave the watched figures out when the watch history fails', async () => {
      server.use(http.get(WATCHED_MOVIES_URL, notFound));
      await renderSettled();

      expect(watchedBox()).toBeNull();
      expect(share()).toBeUndefined();
      expect(creditTitles()).toHaveLength(6);
      expect(
        buttonNames(histogram() ?? undefined),
      ).toEqual(['2025–2029, 2 credits', '2020–2024, 1 credit']);
    });
  });

  describe('credits', () => {
    it('should list the Departments, their own first, each with its count', async () => {
      await renderSettled();
      const menu = await openMenuByClick('Department: Acting 6', 'Department');

      expect(readMenuRows('menuitemradio', menu)).toEqual([
        'Acting 6',
        'Created By 1',
        'Writing 1',
        'Production 2',
        'Crew 1',
      ]);
      expect(within(menu).queryByRole('group', { name: 'Crew' })).toBeNull();
    });

    it('should list the kinds of title and the sorts', async () => {
      await renderSettled();

      await openMenuByClick('Media: All', 'Media');
      expect(readMenuRows('menuitemradio')).toEqual(['All', 'Movies', 'Shows']);
      await pickMenuRadio('Shows');
      await waitFor(() =>
        expect(creditTitles()).toEqual(['Skip Intro', '30 Rock'])
      );

      const sorts = await openMenuByClick('Sort: Released', 'Sort by');
      expect(readMenuRows('menuitemradio', sorts)).toEqual([
        'Released',
        'Title',
        'Runtime',
        'Episode Count',
        'Percentage',
        'Votes',
      ]);
      expect(within(sorts).getAllByRole('separator')).toHaveLength(1);
      expect(
        within(sorts).getByRole('separator').nextElementSibling?.textContent,
      ).toContain('Percentage');
      await pickMenuRadio('Title');
      await waitFor(() =>
        expect(creditTitles()).toEqual(['30 Rock', 'Skip Intro'])
      );
    });

    it('should sort a crew credit that has an episode count by it, and tag it', async () => {
      const { cast, crew } = MattDamonShowCreditsResponseMock;
      server.use(
        http.get(MATT_DAMON_SHOW_CREDITS_URL, () =>
          HttpResponse.json({
            cast,
            crew: {
              ...crew,
              production: crew?.production?.map((credit) => ({
                ...credit,
                episode_count: 7,
              })),
            },
          })),
      );
      await renderSettled(MATT, '?department=production&sort=episodes,desc');

      expect(creditTitles()).toEqual(['Push, Nevada', 'Promised Land']);
      expect(episodeTags()).toEqual(['7 episodes', undefined]);
    });

    it('should count no episodes for a show with none aired', async () => {
      const { cast, crew } = MattDamonShowCreditsResponseMock;
      server.use(
        http.get(MATT_DAMON_SHOW_CREDITS_URL, () =>
          HttpResponse.json({
            cast: cast?.map((credit) =>
              credit.show.title === 'Skip Intro'
                ? { ...credit, episode_count: 0 }
                : credit
            ),
            crew,
          })),
      );
      await renderSettled(MATT, '?display=show&sort=episodes,asc');

      expect(creditTitles()).toEqual(['30 Rock', 'Skip Intro']);
      expect(episodeTags()).toEqual(['4 episodes', undefined]);
    });

    it('should show the watched share of the list', async () => {
      serveMoviePlays([ODYSSEY_ID]);
      await renderSettled();
      expect(share()).toMatch(/^16%/);
      expect(share()).toContain('1 / 6 items');
      expect(countStat('Watched').querySelector('.trakt-share-pie'))
        .toBeInTheDocument();

      expect(screen.getByRole('button', { name: 'Filter by title' }))
        .toBeInTheDocument();
      await applyTerm('Filter by title', 'odyssey');
      await waitFor(() => expect(creditTitles()).toEqual(['The Odyssey']));
      expect(share()).toMatch(/^100%/);
      expect(watchedBox()).toHaveTextContent('1 / 6 items');
    });

    it('should keep the toolbar, with no share, over a list the filters empty', async () => {
      await renderSettled(MATT, '?terms=nothing-like-it');

      expect(credits()).toHaveTextContent('Nothing matches these filters.');
      expect(share()).toBeUndefined();
      expect(screen.getByRole('button', { name: 'Department: Acting 6' }))
        .toBeInTheDocument();
    });

    it('should offer the Self states', async () => {
      await renderSettled();
      await openEyeMenu();

      expect(screen.getByRole('menuitemcheckbox', { name: /Hide Self/ }))
        .toBeInTheDocument();
    });

    it('should show the failure of a store the eye needs in the list alone', async () => {
      failOnce(RATED_MOVIES_URL);
      await renderSettled(MATT, '?hide=rated');

      expect(credits()).toHaveTextContent("Couldn't load this section.");
      expect(share()).toBeUndefined();
      expect(screen.getByRole('button', { name: 'Department: Acting 6' }))
        .toBeInTheDocument();
      expect(headings()).toEqual(['Biography', 'Known For', 'Credits']);
    });

    it('should wait in the list alone while a store the eye needs loads', async () => {
      const { release } = holdRequest({ method: 'get', url: RATED_MOVIES_URL });
      const { waitForLateRequests } = await renderPage(MATT, '?hide=rated');
      const department = await screen.findByRole('button', {
        name: 'Department: Acting 6',
      });
      const list = document.querySelector<HTMLElement>('.trakt-credits-list');

      expect(list && pendingSpinnerOf(list)).toBeInTheDocument();
      expect(creditTitles()).toEqual([]);
      expect(share()).toBeUndefined();

      release();
      await waitForLateRequests();
      expect(creditTitles()).not.toEqual([]);
      expect(department).toBeInTheDocument();
    });

    it("should name a period's best known role over the sidebar's row", async () => {
      await renderSettled();

      expect(
        await hoverTooltipLines(
          screen.getByRole('button', { name: /^2025–2029/ }),
        ),
      ).toEqual(['Best known for Odysseus']);
    });

    it('should filter by a pressed period and scroll to the Credits, and clear it on a second press', async () => {
      const scroll = stubScrollIntoView();
      await renderSettled();

      await userEvent.click(screen.getByRole('button', { name: /^2020–2024/ }));
      await waitFor(() => expect(scroll).toHaveBeenCalledOnce());
      expect(scroll.mock.contexts.at(0)).toBe(
        document.getElementById('credits'),
      );
      expect(window.location.search).toBe('?period=2020');
      expect(creditTitles()).toHaveLength(1);

      await userEvent.click(
        screen.getByRole('button', { name: /^2020–2024/, pressed: true }),
      );
      await waitFor(() => expect(creditTitles()).toHaveLength(6));
      expect(window.location.search).toBe('');
      await waitNegativeClaim();
      expect(scroll).toHaveBeenCalledOnce();
    });

    it('should hold the histogram and an options gear on a phone, with no link buttons', async () => {
      setLayout('mobile');
      await renderSettled();

      expect(credits()).toContainElement(histogram());
      expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
      expect(screen.getByRole('button', { name: 'Options' }))
        .toBeInTheDocument();
      expect(isGearDotted()).toBe(false);
    });

    it('should close the options on an Escape from a credit', async () => {
      setLayout('mobile');
      await renderSettled();

      await expectEscapeClosesPanel(
        within(credits() ?? document.body)
          .getByRole('link', { name: 'The Odyssey' }),
      );
    });

    it('should draw no histogram when no credit of the own Department has a year', async () => {
      server.use(
        http.get(MATT_DAMON_MOVIE_CREDITS_URL, () =>
          HttpResponse.json({
            cast: [{
              characters: ['Linus'],
              movie: { ...THE_ODYSSEY_RESPONSE, year: null },
            }],
            crew: {},
          })),
        NO_SHOW_CREDITS,
      );
      await renderSettled();

      expect(creditTitles()).toEqual(['The Odyssey']);
      expect(document.querySelector('.trakt-credit-periods')).toBeNull();
      expect(document.querySelector('.person-periods')).toBeNull();
    });
  });

  describe('the reveal of the credits', () => {
    beforeEach(() => {
      stubScrollIntoView();
      serveLongCredits();
    });

    async function renderOpened() {
      await renderSettled();
      expect(creditTitles()).toHaveLength(55);
      await userEvent.click(screen.getByRole('button', { name: 'more' }));
      expect(creditTitles()).toHaveLength(60);
    }

    it.each([
      {
        name: 'a Department pick',
        search: '?department=production',
        change: async () => {
          await openMenuByClick('Department: Acting 60', 'Department');
          await pickMenuRadio('Production 60');
        },
        first: 55,
      },
      {
        name: 'a Media pick',
        search: '?display=movie',
        change: async () => {
          await openMenuByClick('Media: All', 'Media');
          await pickMenuRadio('Movies');
        },
        first: 55,
      },
      {
        name: 'a press on a period',
        search: '?period=2025',
        change: () =>
          userEvent.click(screen.getByRole('button', { name: /^2025–2029/ })),
        first: 55,
      },
      {
        name: 'a sort pick',
        search: '?sort=votes,desc',
        change: async () => {
          await openMenuByClick('Sort: Released', 'Sort by');
          await pickMenuRadio('Votes');
        },
        first: 50,
      },
      {
        name: 'a press of the direction',
        search: '?sort=released,asc',
        change: () =>
          userEvent.click(
            screen.getByRole('button', { name: 'Sort direction' }),
          ),
        first: 55,
      },
      {
        name: 'a term',
        search: '?terms=title',
        change: () => applyTerm('Filter by title', 'title'),
        first: 55,
      },
    ])(
      'should go back to the first step on $name',
      async ({ search, change, first }) => {
        await renderOpened();

        await change();

        expect(creditTitles()).toHaveLength(first);
        expect(window.location.search).toBe(search);
        expect(screen.queryByRole('button', { name: 'less' })).toBeNull();
        expect(screen.getByRole('button', { name: 'more' })).toBeVisible();
      },
    );

    it('should keep the open step on a change of the eye', async () => {
      await renderOpened();

      await openEyeMenu();
      await pressMenuCheckbox('Hide Self');

      expect(window.location.search).toBe('?hide=self');
      expect(creditTitles()).toHaveLength(60);
      expect(screen.getByRole('button', { name: 'less' })).toBeVisible();
    });
  });

  describe('a move to another person', () => {
    // What the page says of the person it moved to.
    const expectDavid = () => {
      expect(personName()).toBe('David Keighley');
      expect(bar()).toBeNull();
      expect(credits()).not.toHaveTextContent('Skip Intro');
      expect(document.body).not.toHaveTextContent('Boston, Massachusetts');
    };

    it('should show none of the first while the next loads', async () => {
      const { moveTo, waitForLateRequests } = await renderSettled(
        MATT,
        FROM_ODYSSEY,
      );
      const { release } = holdRequest({
        method: 'get',
        url: DAVID_KEIGHLEY_MOVIE_CREDITS_URL,
      });

      await moveTo(DAVID);
      await screen.findByRole('heading', { name: 'David Keighley' });
      await waitFor(() =>
        expect(credits()).toHaveAttribute('aria-busy', 'true')
      );
      expectDavid();
      expect(creditTitles()).toEqual([]);
      expect(histogram()).toBeNull();

      release();
      await waitForLateRequests();
      expectDavid();
      expect(screen.getByRole('button', { name: /^Department: Production/ }))
        .toBeInTheDocument();
    });

    it('should show each person their own on Back and on a second visit', async () => {
      const { moveTo, waitForLateRequests } = await renderSettled(
        MATT,
        FROM_ODYSSEY,
      );
      const matts = creditTitles();
      await moveTo(DAVID);
      await waitForLateRequests();
      const davids = creditTitles();
      expect(davids).not.toEqual(matts);

      await moveTo(MATT, FROM_ODYSSEY);
      await waitFor(() => expect(personName()).toBe('Matt Damon'));
      await waitFor(() => expect(creditTitles()).toEqual(matts));
      expect(roleTag()).toHaveTextContent('Odysseus');
      expect(screen.getByRole('button', { name: 'Department: Acting 6' }))
        .toBeInTheDocument();
      expect(watchedBox()).toHaveTextContent('0 / 6 items');

      const requests = await captureRequests(async () => {
        await moveTo(DAVID);
        await waitFor(() => expect(creditTitles()).toEqual(davids));
        await waitForLateRequests();
      }, { pathIncludes: '/people/' });
      expect(requests).toEqual([]);
      expectDavid();
    });

    it('should not scroll the next to their Credits for a period pressed on the first', async () => {
      const scroll = stubScrollIntoView();
      const { moveTo, waitForLateRequests } = await renderSettled(DAVID);
      // The next person is known as the page moves, as the route's load leaves it.
      await moveTo(MATT);
      await waitForLateRequests();
      const { land } = startNavigation('link', resolve(`/people/${DAVID}`));

      await userEvent.click(screen.getByRole('button', { name: /^2020–2024/ }));
      await moveTo(DAVID);
      land();
      await waitForLateRequests();

      expect(personName()).toBe('David Keighley');
      expect(credits()).toBeInTheDocument();
      expect(window.location.search).toBe('');
      expect(scroll).not.toHaveBeenCalled();
    });

    it('should close the options of the first', async () => {
      setLayout('mobile');
      const { moveTo, waitForLateRequests } = await renderSettled();
      await userEvent.click(screen.getByRole('button', { name: 'Options' }));
      expect(screen.getByRole('button', { name: 'Options' }))
        .toHaveAttribute('aria-expanded', 'true');

      await moveTo(DAVID);
      await waitForLateRequests();
      expect(screen.getByRole('button', { name: 'Options' }))
        .toHaveAttribute('aria-expanded', 'false');
    });
  });
});
