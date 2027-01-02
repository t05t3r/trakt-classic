import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_PEOPLE_URL } from '#mocks/data/movies/HERETIC_PEOPLE_URL.ts';
import { MATRIX_ADDRESS } from '#mocks/data/movies/MATRIX_ADDRESS.ts';
import { MATRIX_SUMMARY_URL } from '#mocks/data/movies/MATRIX_SUMMARY_URL.ts';
import { SILO_ADDRESS } from '#mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '#mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_SEASON_ADDRESS } from '#mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { MovieHereticPeopleResponseMock } from '#mocks/data/summary/movies/heretic/response/MovieHereticPeopleResponseMock.ts';
import { PeopleEmptyResponseMock } from '#mocks/data/summary/response/PeopleEmptyResponseMock.ts';
import { server } from '#mocks/server.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { expectOneSection } from '#test/beds/dom/expectOneSection.ts';
import { applyTerm } from '#test/beds/forms/applyTerm.ts';
import { posterGrid } from '#test/beds/media/posterGrid.ts';
import { posterCardNames } from '#test/beds/media/posterCardNames.ts';
import { posterGridColumns } from '#test/beds/media/posterGridColumns.ts';
import { openDialogByClick } from '#test/beds/menus/openDialogByClick.ts';
import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '#test/beds/menus/pickMenuRadio.ts';
import { readMenuRows } from '#test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { rateLimited } from '#test/beds/request/rateLimited.ts';
import { stubScrollIntoView } from '#test/beds/scroll/stubScrollIntoView.ts';
import { expectEscapeClosesPanel } from '#test/beds/subnav/expectEscapeClosesPanel.ts';
import { isGearDotted } from '#test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '#test/beds/subnav/isTriggerChanged.ts';
import { toolbarSpinnerOf } from '#test/beds/subnav/toolbarSpinnerOf.ts';
import { findBreadcrumb } from '#test/beds/summary/findBreadcrumb.ts';
import { serveMatrix } from '#test/beds/summary/serveMatrix.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { controlViewport } from '#test/beds/viewport/controlViewport.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { PeopleResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import PeoplePage from './PeoplePage.svelte';

const PATH = '/movies/heretic-2024/people';
const MATRIX_PATH = `/movies/${MATRIX_ADDRESS.slug}/people` as const;
const FILTER = 'Filter by name or role';
const NOBODY = 'No people listed.';

// Nothing is in view, so only the page itself marks a sidebar entry current.
controlViewport();

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  tabletLarge: WELL_KNOWN_MEDIA_QUERY.tabletLarge,
  tabletSmall: WELL_KNOWN_MEDIA_QUERY.tabletSmall,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const serveHeretic = (body: PeopleResponse) =>
  server.use(http.get(HERETIC_PEOPLE_URL, () => HttpResponse.json(body)));

// `Person 1` on, each an extra but the third, who plays the lead.
const numberedCast = (count: number): PeopleResponse => ({
  cast: Array.from({ length: count }, (_, index) => ({
    character: index === 2 ? 'Lead' : 'Extra',
    characters: [index === 2 ? 'Lead' : 'Extra'],
    person: {
      name: `Person ${index + 1}`,
      ids: { trakt: index + 1, slug: `person-${index + 1}`, tmdb: index + 1 },
    },
  })),
  crew: { directing: MovieHereticPeopleResponseMock.crew?.directing ?? [] },
});

async function renderPage(address: TitleAddress = HERETIC_ADDRESS) {
  const page = renderComponent(PeoplePage, {
    props: { address },
    factory: () => ({ waitForLateRequests: useWaitForLateRequests() }),
  });
  await findBreadcrumb();

  return { ...page, ...(await page.hooks) };
}

// The frame that holds the people, or the state standing in for them.
const peopleFrame = () => document.querySelector('.trakt-status-frame');

const button = (name: string) => screen.queryByRole('button', { name });

const names = () => posterCardNames(document.body);

const expectShown = (count: number) =>
  waitFor(() => expect(names()).toHaveLength(count));

// What the phone's row says of the shown group.
const phoneGroup = () =>
  document.querySelector('.people-group')?.textContent.replace(/\s+/g, ' ')
    .trim();

async function pickDepartment(trigger: string, name: string) {
  await openMenuByClick(trigger, 'Department');
  await pickMenuRadio(name);
}

async function pickSort(from: string, to: string) {
  await openMenuByClick(`Sort: ${from}`, 'Sort by');
  await pickMenuRadio(to);
}

const expectNoControls = () => {
  expect(screen.queryByRole('button', { name: /^(Actors|Crew|Sort):/ }))
    .toBeNull();
  expect(screen.queryByRole('button', { name: /^(Filter by|Options)/ }))
    .toBeNull();
  expect(phoneGroup()).toBeUndefined();
};

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
  followNavigations(PATH);
});

describe('section: PeoplePage', () => {
  describe('the frame', () => {
    it.each([
      {
        address: HERETIC_ADDRESS,
        path: '/movies/heretic-2024',
        group: 'Cast 15',
        media: 'Heretic (2024)',
        first: 'Hugh Grant',
        href: '/people/hugh-grant?movie=916302&department=acting',
      },
      {
        address: SILO_ADDRESS,
        path: '/shows/silo',
        group: 'Series Regulars 13',
        media: 'Silo',
        first: 'Rebecca Ferguson',
        href: '/people/rebecca-ferguson?show=180770&department=acting',
      },
      {
        address: SILO_SEASON_ADDRESS,
        path: '/shows/silo/seasons/1',
        group: 'Season Regulars 13',
        media: 'Silo Season 1',
        first: 'Rebecca Ferguson',
        href: '/people/rebecca-ferguson?show=180770&department=acting',
      },
      {
        address: SILO_EPISODE_ADDRESS,
        path: '/shows/silo/seasons/1/episodes/1',
        group: 'Season Regulars 7',
        media: 'Silo',
        first: 'Rebecca Ferguson',
        href: '/people/rebecca-ferguson?show=180770&department=acting',
      },
    ])(
      "should show the $address.type's first group, as People of its title",
      async ({ address, path, group, media, first, href }) => {
        await renderPage(address);

        expect(
          await screen.findByRole('button', { name: `Actors: ${group}` }),
        ).toBeVisible();
        expect(names().at(0)).toBe(first);
        expect(screen.getByRole('link', { name: first }))
          .toHaveAttribute('href', href);

        const entry = screen.getByRole('link', { name: 'People' });
        expect(entry).toHaveAttribute('href', `${path}/people`);
        expect(entry).toHaveAttribute('aria-current', 'true');
        expect(screen.getByText('People', {
          selector: '[aria-current="page"]',
        })).toBeInTheDocument();
        await waitFor(() => expect(document.title).toContain('People: '));
        expect(document.title).toContain(media);
      },
    );

    it('should name its section People, with no heading level skipped down to the cards', async () => {
      await renderPage();
      await expectShown(15);

      expectOneSection('People');
    });

    it('should read the title and its people once each', async () => {
      const requests = await captureRequests(async () => {
        const { waitForLateRequests } = await renderPage();
        await expectShown(15);
        await waitForLateRequests();
      });

      expect(
        requests.filter((request) => /heretic-2024(\/people)?$/.test(request))
          .toSorted(),
      ).toEqual([
        'GET /movies/heretic-2024',
        'GET /movies/heretic-2024/people',
      ]);
    });
  });

  describe('the Department', () => {
    it('should list every group with its total, the crew under its own heading', async () => {
      await renderPage();
      await expectShown(15);
      const menu = await openMenuByClick('Actors: Cast 15', 'Department');

      expect(
        readMenuRows(
          'menuitemradio',
          within(menu).getByRole('group', { name: 'Crew' }),
        ).slice(0, 3),
      ).toEqual(['Directing 3', 'Writing 2', 'Production 1']);
      expect(
        readMenuRows(
          'menuitemradio',
          within(menu).getByRole('group', { name: 'Actors' }),
        ),
      ).toEqual(['Cast 15']);
    });

    it('should show a pick and replace the URL with it, the term and the sort kept', async () => {
      followNavigations(PATH, '?sort=name,desc&terms=s');
      await renderPage();
      await screen.findByRole('button', { name: 'Actors: Cast 15' });

      await pickDepartment('Actors: Cast 15', 'Directing 3');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${PATH}?sort=name,desc&terms=s&department=directing`,
      );
      expect(isTriggerChanged('Crew: Directing 3')).toBe(true);
      expect(names()).toEqual(['Scott Beck', 'Richard Cowan', 'Bryan Woods']);
      expect(screen.getByRole('link', { name: 'Scott Beck' })).toHaveAttribute(
        'href',
        '/people/scott-beck?movie=916302&department=directing',
      );
    });

    it('should show the first group, with no message, for a value the title lacks', async () => {
      followNavigations(PATH, '?department=guest-stars');
      await renderPage();
      await expectShown(15);

      expect(isTriggerChanged('Actors: Cast 15')).toBe(false);
      expect(screen.queryByText(NOBODY)).toBeNull();
    });

    it('should say a picked group lists nobody, every control still there', async () => {
      serveHeretic({ cast: [], crew: numberedCast(0).crew });
      followNavigations(PATH, '?department=cast');
      await renderPage();

      expect(await screen.findByText(NOBODY)).toBeVisible();
      expect(button('Actors: Cast 0')).toBeVisible();
      expect(button('Sort: Billing')).toBeVisible();
      expect(button(FILTER)).toBeVisible();
    });
  });

  describe('the sort', () => {
    it('should order the group by a pick, then the other way by its direction', async () => {
      await renderPage();
      await expectShown(15);
      expect(isTriggerChanged('Sort: Billing')).toBe(false);

      await pickSort('Billing', 'Name');

      expect(lastReplace()).toBe(`${PATH}?sort=name,asc`);
      expect(names().slice(0, 2)).toEqual(['Anesha Bailey', 'Carolyn Adair']);

      await userEvent.click(
        screen.getByRole('button', { name: 'Sort direction' }),
      );

      expect(lastReplace()).toBe(`${PATH}?sort=name,desc`);
      expect(names().slice(0, 2)).toEqual(['Wendy Gorling', 'Topher Grace']);
      expect(isTriggerChanged('Sort: Name')).toBe(true);
    });

    it('should offer Billing, Name and Role', async () => {
      await renderPage();
      await expectShown(15);
      await openMenuByClick('Sort: Billing', 'Sort by');

      expect(readMenuRows('menuitemradio')).toEqual([
        'Billing',
        'Name',
        'Role',
      ]);
    });
  });

  describe('the search', () => {
    it('should keep who matches by name or role, the total unchanged', async () => {
      await renderPage();
      await expectShown(15);

      await applyTerm(FILTER, 'SISTER ');

      expect(lastReplace()).toBe(`${PATH}?terms=SISTER`);
      expect(names()).toEqual(['Sophie Thatcher', 'Chloe East']);
      expect(button('Actors: Cast 15')).toBeVisible();
      expect(button(`${FILTER}: SISTER`)).toHaveClass('is-selected');
    });

    it('should say nothing matches a term that leaves nobody', async () => {
      followNavigations(PATH, '?terms=zzz');
      await renderPage();

      expect(await screen.findByText('Nothing matches these filters.'))
        .toBeVisible();
      expect(button('Actors: Cast 15')).toBeVisible();

      await applyTerm(FILTER, ' ');

      expect(lastReplace()).toBe(PATH);
      expect(names()).toHaveLength(15);
    });

    it('should explain what it filters by', async () => {
      await renderPage();
      await expectShown(15);
      await openDialogByClick(FILTER, FILTER);

      expect(screen.getByRole('textbox', { name: 'Search terms' }))
        .toHaveAccessibleDescription(
          'Only display people with a name or role matching your search term.',
        );
    });
  });

  describe('the reveal', () => {
    it.each(
      [
        { layout: 'desktop', steps: [63, 126, 130] },
        { layout: 'tabletLarge', steps: [66, 130] },
        { layout: 'tabletSmall', steps: [64, 128, 130] },
        { layout: 'mobile', steps: [63, 126, 130] },
      ] as const,
    )(
      'should open a batch at a time at the $layout width, and undo the last by less',
      async ({ layout, steps }) => {
        stubScrollIntoView();
        setLayout(layout);
        serveHeretic(numberedCast(130));
        await renderPage();
        await expectShown(steps[0]);
        expect(button('less')).toBeNull();

        for (const step of steps.slice(1)) {
          await userEvent.click(screen.getByRole('button', { name: 'more' }));
          expect(names()).toHaveLength(step);
        }
        expect(button('more')).toBeNull();

        await userEvent.click(screen.getByRole('button', { name: 'less' }));
        expect(names()).toHaveLength(steps.at(-2) ?? 0);
      },
    );

    it('should have no foot for a group of one batch', async () => {
      serveHeretic(numberedCast(63));
      await renderPage();
      await expectShown(63);

      expect(button('more')).toBeNull();
      expect(button('less')).toBeNull();
    });

    it.each([
      {
        name: 'a sort pick',
        change: () => pickSort('Billing', 'Name'),
      },
      {
        name: 'a press of the direction',
        change: () =>
          userEvent.click(
            screen.getByRole('button', { name: 'Sort direction' }),
          ),
      },
      { name: 'a term', change: () => applyTerm(FILTER, 'extra') },
      {
        name: 'a Department pick and back',
        change: async () => {
          await pickDepartment('Actors: Cast 130', 'Directing 3');
          await pickDepartment('Crew: Directing 3', 'Cast 130');
        },
      },
    ])('should go back to the first batch on $name', async ({ change }) => {
      serveHeretic(numberedCast(130));
      await renderPage();
      await expectShown(63);
      await userEvent.click(screen.getByRole('button', { name: 'more' }));
      expect(names()).toHaveLength(126);

      await change();

      expect(names()).toHaveLength(63);
      expect(button('less')).toBeNull();
    });

    it('should open where it stood when Back returns to its history entry', async () => {
      serveHeretic(numberedCast(130));
      const { unmount } = await renderPage();
      await expectShown(63);
      await userEvent.click(screen.getByRole('button', { name: 'more' }));
      unmount();

      await renderPage();

      await expectShown(126);
    });

    it('should search people not revealed yet', async () => {
      serveHeretic(numberedCast(130));
      await renderPage();
      await expectShown(63);

      await applyTerm(FILTER, 'person 130');

      expect(names()).toEqual(['Person 130']);
    });

    it('should start at the first batch on another title', async () => {
      serveHeretic(numberedCast(130));
      serveMatrix();
      server.use(
        http.get(
          `${MATRIX_SUMMARY_URL}/people`,
          () => HttpResponse.json(numberedCast(140)),
        ),
      );
      const { rerender } = await renderPage();
      await expectShown(63);
      await userEvent.click(screen.getByRole('button', { name: 'more' }));

      // As the router moves: the URL and the address together.
      await goto(resolve(MATRIX_PATH));
      await rerender({ address: MATRIX_ADDRESS });

      await screen.findByRole('button', { name: 'Actors: Cast 140' });
      expect(names()).toHaveLength(63);
    });
  });

  it('should lay the grid out 7, 6, 4 and 3 across', async () => {
    await renderPage();
    await expectShown(15);

    expect(posterGridColumns(posterGrid(document.body))).toEqual([
      '7',
      '6',
      '4',
      '3',
    ]);
  });

  describe('on a phone', () => {
    beforeEach(() => setLayout('mobile'));

    it('should name the shown group and its total beside the gear', async () => {
      await renderPage();
      await expectShown(15);
      expect(phoneGroup()).toBe('Cast 15');
      expect(isGearDotted()).toBe(false);

      await userEvent.click(screen.getByRole('button', { name: 'Options' }));
      await pickDepartment('Actors: Cast 15', 'Costume & Make-Up 1');

      expect(phoneGroup()).toBe('Costume & Make-Up 1');
      expect(isGearDotted()).toBe(true);
    });

    it('should dot the gear for a sort off its default, and not for a term', async () => {
      followNavigations(PATH, '?terms=sister');
      await renderPage();
      await expectShown(2);
      expect(isGearDotted()).toBe(false);

      await userEvent.click(screen.getByRole('button', { name: 'Options' }));
      await pickSort('Billing', 'Role');

      expect(isGearDotted()).toBe(true);
    });

    it('should close the panel on an Escape from a card', async () => {
      await renderPage();

      await expectEscapeClosesPanel(
        await screen.findByRole('link', { name: 'Hugh Grant' }),
      );
    });
  });

  it('should leave the group to the menu on wider screens', async () => {
    await renderPage();
    await expectShown(15);

    expect(phoneGroup()).toBeUndefined();
  });

  describe('the states', () => {
    beforeEach(() => setLayout('mobile'));

    it('should show the spinner alone while the people load', async () => {
      const { requested, release } = holdRequest({
        method: 'get',
        url: HERETIC_PEOPLE_URL,
      });
      const { container } = await renderPage();
      await requested;

      expect(toolbarSpinnerOf(container)).not.toBeNull();
      expectNoControls();
      expect(names()).toEqual([]);
      expect(peopleFrame()).toHaveClass('has-margin');

      release();
      await expectShown(15);

      expect(toolbarSpinnerOf(container)).toBeNull();
      expect(peopleFrame()).not.toHaveClass('has-margin');
    });

    it('should say a title lists nobody, with an empty toolbar', async () => {
      serveHeretic(PeopleEmptyResponseMock);
      const { container } = await renderPage();

      expect(await screen.findByText(NOBODY)).toBeVisible();
      expect(peopleFrame()).toHaveClass('has-margin');
      expect(toolbarSpinnerOf(container)).toBeNull();
      expectNoControls();
    });

    it.each([
      {
        name: 'an error',
        answer: undefined,
        text: "Couldn't load this section.",
      },
      {
        name: 'a rate limit',
        answer: rateLimited(),
        text:
          "Trakt is rate limiting you. Couldn't load this section. Try again in a few minutes.",
      },
    ])(
      'should show $name with Retry and an empty toolbar, then the people',
      async ({ answer, text }) => {
        failOnce(HERETIC_PEOPLE_URL, answer);
        const { container } = await renderPage();

        expect(await screen.findByText(text, { exact: false })).toBeVisible();
        expect(peopleFrame()).toHaveClass('has-margin');
        expect(toolbarSpinnerOf(container)).toBeNull();
        expectNoControls();

        await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

        await expectShown(15);
      },
    );
  });
});
