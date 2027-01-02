import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { PeopleGroup } from '#lib/features/summary/PeopleGroup.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { SILO } from '#mocks/data/media-actions/SILO.ts';
import { MOVIE_PATH } from '#mocks/data/navigation/MOVIE_PATH.ts';
import { SEASON_PATH } from '#mocks/data/navigation/SEASON_PATH.ts';
import { SHOW_PATH } from '#mocks/data/navigation/SHOW_PATH.ts';
import { NO_HEADSHOT } from '#mocks/data/people/NO_HEADSHOT.ts';
import { HERETIC_PEOPLE_GROUPS } from '#mocks/data/summary/movies/heretic/HERETIC_PEOPLE_GROUPS.ts';
import { SILO_SEASON_PEOPLE_GROUPS } from '#mocks/data/summary/seasons/silo/SILO_SEASON_PEOPLE_GROUPS.ts';
import { ShowSiloPeopleMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { SILO_PEOPLE_GROUPS } from '#mocks/data/summary/shows/silo/SILO_PEOPLE_GROUPS.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { cardLines } from '#test/beds/media-card/cardLines.ts';
import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '#test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '#test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '#test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { isTriggerChanged } from '#test/beds/subnav/isTriggerChanged.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import PeopleBlock from './PeopleBlock.svelte';
import type { PeopleBlockProps } from './PeopleBlockProps.ts';

const SHOW_PROPS: PeopleBlockProps = {
  status: { kind: 'ready', data: SILO_PEOPLE_GROUPS },
  origin: SILO,
  urlOf: (department) => UrlBuilder.titlePeople(SHOW_PATH, department),
};

const MOVIE_PROPS: PeopleBlockProps = {
  status: { kind: 'ready', data: HERETIC_PEOPLE_GROUPS },
  origin: HERETIC,
  urlOf: (department) => UrlBuilder.titlePeople(MOVIE_PATH, department),
};

const NUMBERED_CAST: PeopleGroup = {
  kind: 'cast',
  value: 'cast',
  label: 'Cast',
  members: Array.from({ length: 22 }, (_, index) => ({
    key: `person-${index + 1}`,
    name: `Person ${index + 1}`,
    headshot: NO_HEADSHOT,
    role: '',
  })),
};

const renderBlock = (props: Partial<PeopleBlockProps> = {}) =>
  renderComponent(PeopleBlock, { props: { ...SHOW_PROPS, ...props } });

const row = (name: string) => screen.getByRole('list', { name });

const cardsIn = (name: string) => within(row(name)).getAllByRole('listitem');

const nameLinks = (name: string) => within(row(name)).getAllByRole('link');

const firstCard = (name: string) =>
  assertDefined(
    cardsIn(name).at(0)?.querySelector<HTMLElement>('.trakt-poster-card'),
  );

const allPeopleLink = () => screen.getByRole('link', { name: 'All people' });

const expectNoControls = () => {
  expect(screen.queryByRole('button', { name: /^(Actors|Crew):/ })).toBeNull();
  expect(screen.queryByRole('link', { name: 'All people' })).toBeNull();
};

describe('component: PeopleBlock', () => {
  describe('the row', () => {
    it('should list the first group, each person linked from the show under Acting', () => {
      openAt(SHOW_PATH);
      renderBlock();

      const links = nameLinks('Actors: Series Regulars');

      expect(links).toHaveLength(13);
      expect(links.at(0)).toHaveTextContent('Rebecca Ferguson');
      expect(links.at(0)).toHaveAttribute(
        'href',
        '/people/rebecca-ferguson?show=180770&department=acting',
      );
      expect(cardLines(firstCard('Actors: Series Regulars')))
        .toEqual(['Juliette Nichols', '19 episodes']);
    });

    it('should show the group the URL asks for', () => {
      openAt(`${SHOW_PATH}?department=guest-stars`);
      renderBlock();

      expect(screen.getByRole('button', { name: 'Actors: Guest Stars 2' }))
        .toBeVisible();
      expect(
        nameLinks('Actors: Guest Stars').map((link) =>
          link.getAttribute('href')
        ),
      ).toEqual([
        '/people/rashida-jones?show=180770&department=acting',
        '/people/david-oyelowo?show=180770&department=acting',
      ]);
    });

    it("should show a Department's people with their jobs, linked under it, with no episode count", () => {
      openAt(`${SHOW_PATH}?department=created-by`);
      renderBlock();

      expect(nameLinks('Crew: Created By').at(0)).toHaveAttribute(
        'href',
        '/people/graham-yost?show=180770&department=created-by',
      );
      expect(cardLines(firstCard('Crew: Created By')))
        .toEqual(['Creator, Developer']);
    });

    it('should link from the movie on a movie', () => {
      openAt(MOVIE_PATH);
      renderBlock(MOVIE_PROPS);

      expect(nameLinks('Actors: Cast')).toHaveLength(15);
      expect(nameLinks('Actors: Cast').at(0)).toHaveAttribute(
        'href',
        '/people/hugh-grant?movie=916302&department=acting',
      );
    });

    it('should end a longer group with its 21st person, its total still in the menu', () => {
      openAt(MOVIE_PATH);
      renderBlock({
        ...MOVIE_PROPS,
        status: { kind: 'ready', data: [NUMBERED_CAST] },
      });

      const names = nameLinks('Actors: Cast').map(({ textContent }) =>
        textContent?.trim()
      );

      expect(names).toHaveLength(21);
      expect(names.at(0)).toBe('Person 1');
      expect(names.at(-1)).toBe('Person 21');
      expect(screen.getByRole('button', { name: 'Actors: Cast 22' }))
        .toBeVisible();
    });

    it("should show each person's headshot thumbnail", () => {
      openAt(SHOW_PATH);
      renderBlock();

      const headshot = firstCard('Actors: Series Regulars')
        .querySelector('img:not(.placeholder)');

      expect(headshot).toHaveAttribute(
        'src',
        ShowSiloPeopleMappedMock.cast.at(0)?.headshot.url.thumb,
      );
      expect(headshot).toHaveAttribute('alt', '');
    });

    it.each([
      {
        type: 'show',
        props: SHOW_PROPS,
        path: SHOW_PATH,
        name: 'Actors: Series Regulars',
        lines: ['Rebecca Ferguson', 'Juliette Nichols', '19 episodes'],
      },
      {
        type: 'movie',
        props: MOVIE_PROPS,
        path: MOVIE_PATH,
        name: 'Actors: Cast',
        lines: ['Hugh Grant', 'Mr. Reed'],
      },
    ])(
      "should say a $type card's lines in its tooltip",
      async ({ props, path, name, lines }) => {
        stubClientRects();
        openAt(path);
        renderBlock(props);
        const link = assertDefined(nameLinks(name).at(0));

        expect(await hoverTooltipLines(link)).toEqual(lines);
        expect(link).not.toHaveAttribute('title');
      },
    );
  });

  describe('the Department menu', () => {
    it('should list the cast groups, then the crew Departments, each with its total', async () => {
      stubClientRects();
      openAt(SHOW_PATH);
      renderBlock();

      await openMenuByClick('Actors: Series Regulars 13', 'Department');

      expect(
        readMenuRows(
          'menuitemradio',
          screen.getByRole('group', {
            name: 'Actors',
          }),
        ),
      ).toEqual(['Series Regulars 13', 'Guest Stars 2']);
      expect(
        readMenuRows(
          'menuitemradio',
          screen.getByRole('group', {
            name: 'Crew',
          }),
        ),
      ).toEqual([
        'Created By 2',
        'Directing 2',
        'Writing 2',
        'Production 1',
        'Art 1',
        'Camera 1',
        'Costume & Make-Up 1',
        'Editing 1',
        'Sound 1',
        'Stunts 1',
        'Visual Effects 1',
      ]);
      expect(readCheckedMenuRow()).toBe('Series Regulars 13');
      expect(isTriggerChanged('Actors: Series Regulars 13')).toBe(false);
    });

    it("should name a season's regulars Season Regulars", () => {
      openAt(SEASON_PATH);
      renderBlock({
        status: { kind: 'ready', data: SILO_SEASON_PEOPLE_GROUPS },
      });

      expect(
        screen.getByRole('button', { name: 'Actors: Season Regulars 13' }),
      ).toBeVisible();
      expect(nameLinks('Actors: Season Regulars')).toHaveLength(13);
    });

    it("should open the default group at an old link's ?actors=guest", () => {
      openAt(`${MOVIE_PATH}?actors=guest`);
      renderBlock(MOVIE_PROPS);

      expect(screen.getByRole('button', { name: 'Actors: Cast 15' }))
        .toBeVisible();
    });

    it('should swap the row and light the trigger on a pick, its value in the URL', async () => {
      stubClientRects();
      followNavigations(SHOW_PATH);
      renderBlock();

      await openMenuByClick('Actors: Series Regulars 13', 'Department');
      await pickMenuRadio('Directing 2');

      expectOneReplace();
      expect(lastReplace()).toBe(`${SHOW_PATH}?department=directing`);
      expect(nameLinks('Crew: Directing')).toHaveLength(2);
      expect(isTriggerChanged('Crew: Directing 2')).toBe(true);
      expect(screen.getByRole('button', { name: 'Crew: Directing 2' }))
        .toHaveFocus();
    });

    it('should take the param out of the URL when the default is picked', async () => {
      stubClientRects();
      followNavigations(SHOW_PATH, '?department=guest-stars');
      renderBlock();

      await openMenuByClick('Actors: Guest Stars 2', 'Department');
      await pickMenuRadio('Series Regulars 13');

      expect(lastReplace()).toBe(SHOW_PATH);
      expect(isTriggerChanged('Actors: Series Regulars 13')).toBe(false);
    });

    it('should bring the row back to its first card on a pick', async () => {
      stubClientRects();
      followNavigations(SHOW_PATH);
      renderBlock();
      row('Actors: Series Regulars').scrollLeft = 400;

      await openMenuByClick('Actors: Series Regulars 13', 'Department');
      await pickMenuRadio('Guest Stars 2');

      expect(row('Actors: Guest Stars').scrollLeft).toBe(0);
    });

    it('should leave the row where it was scrolled when its people are read again', async () => {
      openAt(SHOW_PATH);
      const { rerender } = renderBlock();
      row('Actors: Series Regulars').scrollLeft = 400;

      await rerender({
        ...SHOW_PROPS,
        status: {
          kind: 'ready',
          data: SILO_PEOPLE_GROUPS.map((group) => ({ ...group })),
        },
      });

      expect(row('Actors: Series Regulars').scrollLeft).toBe(400);
    });
  });

  describe('the link to all people', () => {
    it.each([
      { search: '', href: `${SHOW_PATH}/people` },
      { search: '?department=series-regulars', href: `${SHOW_PATH}/people` },
      {
        search: '?department=directing',
        href: `${SHOW_PATH}/people?department=directing`,
      },
    ])('should lead to $href at "$search"', ({ search, href }) => {
      openAt(`${SHOW_PATH}${search}`);
      renderBlock();

      expect(allPeopleLink()).toHaveAttribute('href', href);
    });
  });

  describe('the states', () => {
    it('should keep the menu and the link over a group with nobody', () => {
      openAt(`${SHOW_PATH}?department=guest-stars`);
      renderBlock({
        status: {
          kind: 'ready',
          data: SILO_PEOPLE_GROUPS.map((group) =>
            group.value === 'guest-stars' ? { ...group, members: [] } : group
          ),
        },
      });

      expect(screen.getByRole('button', { name: 'Actors: Guest Stars 0' }))
        .toBeVisible();
      expect(allPeopleLink()).toBeVisible();
      expect(screen.getByText('No people listed.')).toBeVisible();
      expect(screen.queryByRole('list')).toBeNull();
    });

    it('should say so under the title, with no menu or link, when nobody is listed', () => {
      openAt(SHOW_PATH);
      renderBlock({ status: { kind: 'empty' } });

      expect(screen.getByRole('heading', { level: 2, name: 'People' }))
        .toBeVisible();
      expect(screen.getByText('No people listed.')).toBeVisible();
      expectNoControls();
    });

    it('should spin beside the title, with no menu or link, while the people load', () => {
      openAt(SHOW_PATH);
      renderBlock({ status: LOADING_STATUS });

      const block = screen.getByRole('region', { name: 'People' });

      expect(block).toHaveAttribute('aria-busy', 'true');
      expect(pendingSpinnerOf(block)).toBeInTheDocument();
      expect(screen.queryByText('No people listed.')).toBeNull();
      expectNoControls();
    });

    it('should offer a Retry, with no menu or link, after an error', () => {
      openAt(SHOW_PATH);
      renderBlock({ status: FAILED_STATUS });

      expect(screen.getByRole('button', { name: 'Retry' })).toBeVisible();
      expectNoControls();
    });
  });
});
