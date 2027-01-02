import HintHost from '$lib/components/tooltip/HintHost.svelte';
import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { buttonSnippet } from '$test/beds/buttons/buttonSnippet.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { cardLines } from '$test/beds/media-card/cardLines.ts';
import { cardActions } from '$test/beds/media/cardActions.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { controlViewport } from '$test/beds/viewport/controlViewport.ts';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet, type Snippet, tick } from 'svelte';
import { describe, expect, expectTypeOf, it } from 'vitest';
import PosterCard from './PosterCard.svelte';
import type { PosterCardMedia, PosterCardProps } from './PosterCardProps.ts';

const viewport = controlViewport();

const badges = createRawSnippet(() => ({
  render: () => '<div class="ribbon">Season Premiere</div>',
}));

const rank = createRawSnippet(() => ({
  render: () => '<span class="pill">4</span>',
}));

const progress = createRawSnippet(() => ({
  render: () => '<div class="bar">progress</div>',
}));

const subtitle = createRawSnippet(() => ({
  render: () => '<a href="/shows/silo">Silo</a>',
}));

const sort = createRawSnippet(() => ({
  render: () => '<span>Added 3 days ago</span>',
}));

const showLead = buttonSnippet('Drop');

const image = createRawSnippet(() => ({
  render: () => '<img src="/img/poster.jpg" alt="Poster">',
}));

function renderCard(props: Partial<PosterCardProps> = {}) {
  render(HintHost);
  const { container } = render(PosterCard, {
    props: {
      media: { type: 'show', title: 'Slow Horses' },
      href: '/shows/slow-horses',
      image,
      ...props,
    },
  });

  const root = assertDefined(
    container.querySelector<HTMLElement>('.trakt-poster-card'),
    'PosterCard rendered no root',
  );

  return { root, posterLink: root.querySelector('a.poster') };
}

const titleRows = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll('.titles > *'),
    (row) => [row.tagName, row.textContent.trim()],
  );

describe('component: PosterCard', () => {
  describe('dropped', () => {
    it('should mark a dropped card and set the badge inside the poster link', () => {
      const { root, posterLink } = renderCard({
        droppedAt: new Date(2026, 2, 4, 21, 5),
      });

      expect(root).toHaveClass('is-dropped');
      expect(posterLink).toContainElement(
        screen.getByRole('img', { name: /Dropped on/ }),
      );
    });

    it('should leave a card without a drop date unmarked and unbadged', () => {
      const { root } = renderCard();

      expect(root).not.toHaveClass('is-dropped');
      expect(screen.queryByRole('img', { name: /Dropped on/ })).toBeNull();
    });
  });

  describe('viewport gate', () => {
    it('should hold the actions back until the card is in view', async () => {
      const { root } = renderCard({ actions: cardActions });

      expect(screen.queryByRole('button', { name: 'Mark as watched' }))
        .toBeNull();

      viewport.enter(root);
      await tick();

      expect(screen.getByRole('button', { name: 'Mark as watched' }))
        .toBeVisible();
    });
  });

  describe('titles', () => {
    it.each<[string, PosterCardMedia, string, ReadonlyArray<string>]>([
      [
        'movie',
        { type: 'movie', title: 'The Batman', year: 2022 },
        'The Batman',
        ['The Batman (2022)'],
      ],
      [
        'movie without a year',
        { type: 'movie', title: 'The Batman' },
        'The Batman',
        ['The Batman'],
      ],
      [
        'show',
        { type: 'show', title: 'Slow Horses', year: 2022 },
        'Slow Horses',
        ['Slow Horses (2022)'],
      ],
      [
        'show without a year',
        { type: 'show', title: 'Slow Horses' },
        'Slow Horses',
        ['Slow Horses'],
      ],
      [
        'season',
        { type: 'season', show: 'Silo', showYear: 2023, number: 3 },
        'Season 3',
        ['Silo (2023)', 'Season 3'],
      ],
      [
        "season without its show's year",
        { type: 'season', show: 'Silo', number: 3 },
        'Season 3',
        ['Silo', 'Season 3'],
      ],
      [
        'specials season',
        { type: 'season', show: 'Silo', showYear: 2023, number: 0 },
        'Specials',
        ['Silo (2023)', 'Specials'],
      ],
      [
        'episode',
        {
          type: 'episode',
          show: "Widow's Bay",
          showYear: 2026,
          season: 1,
          number: 6,
          title: 'Our History',
        },
        '1x06 Our History',
        ["Widow's Bay (2026)", '1x06 "Our History"'],
      ],
      [
        "episode without its show's year",
        {
          type: 'episode',
          show: "Widow's Bay",
          season: 1,
          number: 6,
          title: 'Our History',
        },
        '1x06 Our History',
        ["Widow's Bay", '1x06 "Our History"'],
      ],
    ])(
      'should title a %s card and its poster link, with one tooltip on its poster and its title',
      async (_, media, heading, tooltip) => {
        stubClientRects();
        const { posterLink } = renderCard({ media });

        const title = screen.getByRole('heading', { level: 3, name: heading });
        expect(title.querySelector('a')).toHaveAttribute(
          'href',
          '/shows/slow-horses',
        );
        expect(posterLink).toHaveAccessibleName(
          'show' in media ? `${media.show} ${heading}` : heading,
        );
        expect(await hoverTooltipLines(assertDefined(posterLink)))
          .toEqual(tooltip);
        expect(posterLink).not.toHaveAttribute('title');
        expect(await hoverTooltipLines(title)).toEqual(tooltip);
        expect(title).not.toHaveAttribute('title');
      },
    );

    it('should give a title no tooltip on the card as a whole', () => {
      const { root } = renderCard();

      expect(readHint(root)).toBeUndefined();
    });

    it("should let the pointer through its title's tooltip, which opens over its icons", () => {
      renderCard();

      const title = screen.getByRole('heading', { level: 3 });
      expect(readHint(title)?.isPassThrough).toBe(true);
    });

    it('should let the pointer through its poster tooltip, which opens outside the poster', () => {
      const { posterLink } = renderCard();

      expect(readHint(assertDefined(posterLink))?.isPassThrough).toBe(true);
    });

    it("should set a line as its tooltip's last line, on its poster and its title", async () => {
      stubClientRects();
      const { posterLink } = renderCard({
        media: { type: 'movie', title: 'The Batman', year: 2022 },
        tooltipLine: '16 Jan 2025 17:39',
      });

      const tooltip = ['The Batman (2022)', '16 Jan 2025 17:39'];
      expect(await hoverTooltipLines(assertDefined(posterLink)))
        .toEqual(tooltip);
      expect(await hoverTooltipLines(screen.getByRole('heading', { level: 3 })))
        .toEqual(tooltip);
    });

    it("should show its poster tooltip on the poster link's focus, its one stop, and none past it", async () => {
      stubClientRects();
      const { posterLink } = renderCard();

      await userEvent.tab();

      expect(posterLink).toHaveFocus();
      await waitFor(() =>
        expect(posterLink).toHaveAccessibleDescription('Slow Horses')
      );
      await userEvent.tab();
      const title = screen.getByRole('heading', { level: 3 });
      expect(document.body).toHaveFocus();
      expect(within(title).getByRole('link', { name: 'Slow Horses' }))
        .toHaveAttribute('tabindex', '-1');
      await waitNegativeClaim();
      expect(posterLink).not.toHaveAttribute('aria-describedby');
      expect(title).not.toHaveAttribute('aria-describedby');
    });

    it("should hand its poster tooltip over to the dropped badge's and take it back", async () => {
      stubClientRects();
      const { posterLink } = renderCard({ droppedAt: new Date(2026, 2, 4) });
      const poster = assertDefined(posterLink);
      const badge = screen.getByRole('img', { name: /Dropped on/ });

      await userEvent.hover(badge);
      await waitFor(() =>
        expect(badge).toHaveAccessibleDescription(/Dropped on/)
      );
      expect(poster).not.toHaveAttribute('aria-describedby');

      expect(await hoverTooltipLines(poster)).toEqual(['Slow Horses']);
    });

    // A heading that clipped the ellipsis would clip its link's focus ring too.
    it('should clip a long title on its link, not on the heading', () => {
      renderCard();

      const title = screen.getByRole('heading', { level: 3 });
      expect(title).not.toHaveClass('ellipsis');
      expect(title.querySelector('a')).toHaveClass('ellipsis');
    });

    it("should set an episode's number in bold before its name", () => {
      renderCard({
        media: {
          type: 'episode',
          show: "Widow's Bay",
          season: 1,
          number: 6,
          title: 'Our History',
        },
      });

      const title = screen.getByRole('heading', { level: 3 });
      expect(title.querySelector('b')).toHaveTextContent('1x06');
    });
  });

  describe('show line', () => {
    const EPISODE: PosterCardMedia = {
      type: 'episode',
      show: 'Silo',
      season: 2,
      number: 3,
      title: 'Solo',
    };

    it("should link a season or episode card's show on its one subtitle line", () => {
      renderCard({ media: EPISODE, showHref: '/shows/silo' });

      const line = screen.getByRole('heading', { level: 4 });
      const link = within(line).getByRole('link', { name: 'Silo' });
      expect(link).toHaveAttribute('href', '/shows/silo');
      expect(line).not.toHaveClass('ellipsis');
      expect(link).toHaveClass('ellipsis');
    });

    it.each<{ media: PosterCardMedia; title: string }>([
      { media: EPISODE, title: '2x03 Solo' },
      { media: { type: 'season', show: 'Silo', number: 3 }, title: 'Season 3' },
    ])(
      "should set the show line first and the caller's line second under $title",
      ({ media, title }) => {
        const { root } = renderCard({
          media,
          showHref: '/shows/silo',
          lines: [sort],
        });

        expect(titleRows(root)).toEqual([
          ['H3', title],
          ['H4', 'Silo'],
          ['H4', 'Added 3 days ago'],
        ]);
      },
    );

    it('should set the leading snippet inside the show line, before the name', () => {
      renderCard({ media: EPISODE, showHref: '/shows/silo', showLead });

      const line = screen.getByRole('heading', { level: 4 });
      const lead = within(line).getByRole('button', { name: 'Drop' });
      expect(follows(lead, within(line).getByRole('link'))).toBe(true);
    });

    it('should draw no show line without a show link', () => {
      const { root } = renderCard({
        media: EPISODE,
        lines: [sort],
      });

      expect(root.querySelectorAll('.card-subtitle')).toHaveLength(1);
      expect(cardLines(root)).toEqual(['Added 3 days ago']);
    });

    it('should draw no show line on a movie or show card', () => {
      const { root } = renderCard({ showHref: '/shows/silo' });

      expect(cardLines(root)).toEqual([]);
    });

    it('should take one line and no subtitle beside a show link', () => {
      type Base = Pick<PosterCardProps, 'media' | 'href' | 'image'>;
      type Show = { showHref: '/shows/silo' };

      expectTypeOf<Base & Show & { lines: readonly [Snippet] }>()
        .toExtend<PosterCardProps>();
      expectTypeOf<Base & Show & { lines: readonly [Snippet, Snippet] }>()
        .not.toExtend<PosterCardProps>();
      expectTypeOf<Base & Show & { subtitle: Snippet }>().not
        .toExtend<PosterCardProps>();
    });
  });

  describe('person', () => {
    const PERSON: Partial<PosterCardProps> = {
      media: { type: 'person', name: 'Hugh Grant' },
      href: '/people/hugh-grant',
    };

    const chips = createRawSnippet(() => ({
      render: () => '<span>Age 66</span>',
    }));

    const nameLink = () => screen.getByRole('link', { name: 'Hugh Grant' });

    it('should link the headshot to the person, out of the tab order', () => {
      const { posterLink } = renderCard(PERSON);

      expect(posterLink?.querySelector('img')).toBeInTheDocument();
      expect(posterLink).toHaveAttribute('href', '/people/hugh-grant');
      expect(posterLink).toHaveAttribute('tabindex', '-1');
      expect(posterLink).toHaveAttribute('aria-hidden', 'true');
    });

    it('should announce one link, the name', () => {
      renderCard(PERSON);

      const name = screen.getByRole('heading', { level: 3 });
      expect(screen.getAllByRole('link')).toEqual([
        within(name).getByRole('link', { name: 'Hugh Grant' }),
      ]);
      expect(within(name).getByRole('link'))
        .toHaveAttribute('href', '/people/hugh-grant');
    });

    it('should take one Tab, on the name', async () => {
      renderCard(PERSON);

      await userEvent.tab();
      expect(nameLink()).toHaveFocus();

      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it.each([
      { part: 'headshot', find: () => screen.getByAltText('Poster') },
      {
        part: 'name',
        find: () => screen.getByRole('heading', { level: 3 }),
      },
      { part: 'chips', find: () => screen.getByText('Age 66') },
    ])(
      'should show its one tooltip on the card under a hover of the $part',
      async ({ find }) => {
        stubClientRects();
        renderCard({ ...PERSON, chips, tooltipLine: 'Mr. Reed' });

        expect(await hoverTooltipLines(find(), nameLink()))
          .toEqual(['Hugh Grant', 'Mr. Reed']);
      },
    );

    it('should let the pointer through its tooltip, which opens over other cards', () => {
      const { root } = renderCard(PERSON);

      expect(readHint(root)?.isPassThrough).toBe(true);
    });

    it("should show its tooltip on the name's keyboard focus, as the name's alone", async () => {
      stubClientRects();
      const { root, posterLink } = renderCard(PERSON);

      await userEvent.tab();
      await waitFor(() =>
        expect(nameLink()).toHaveAccessibleDescription('Hugh Grant')
      );
      expect(root).not.toHaveAttribute('aria-describedby');
      expect(posterLink).not.toHaveAttribute('aria-describedby');

      await userEvent.tab();
      await waitFor(() =>
        expect(nameLink()).not.toHaveAttribute('aria-describedby')
      );
    });

    it('should draw no strip', () => {
      const { root } = renderCard(PERSON);

      expect(root.querySelector('.poster-strip')).toBeNull();
    });

    it('should set the chips under the name', () => {
      const { root } = renderCard({ ...PERSON, chips });

      expect(titleRows(root)).toEqual([
        ['H3', 'Hugh Grant'],
        ['DIV', 'Age 66'],
      ]);
    });

    it('should show the name alone without chips', () => {
      const { root } = renderCard(PERSON);

      expect(root.querySelector('.titles')?.children).toHaveLength(1);
    });
  });

  describe('slots', () => {
    it('should name the poster link by its badges and dropped date too, not by its image', () => {
      const { posterLink } = renderCard({
        badges: createRawSnippet(() => ({
          render: () => '<span role="img" aria-label="Your rating: 8"></span>',
        })),
        droppedAt: new Date(2026, 2, 4, 21, 5),
      });

      expect(posterLink).toHaveAccessibleName(
        'Slow Horses Your rating: 8 Dropped on 4 Mar 2026 21:05',
      );
    });

    it('should set the badges inside the poster link', () => {
      const { posterLink } = renderCard({ badges });

      expect(posterLink?.querySelector('.ribbon')).toHaveTextContent(
        'Season Premiere',
      );
    });

    it('should set the rank before the poster link, outside its clip', () => {
      const { root, posterLink } = renderCard({ rank });

      const pill = screen.getByText('4');
      expect(posterLink).not.toContainElement(pill);
      expect(root).toContainElement(pill);
      expect(follows(pill, posterLink ?? root)).toBe(true);
    });

    it('should leave out the rank slot by default', () => {
      const { root } = renderCard();

      expect(root.querySelector('.poster-rank')).toBeNull();
    });

    it('should stack the progress, the title and the subtitle row', () => {
      const { root } = renderCard({ progress, subtitle });

      const titles = root.querySelector('.titles');
      expect(titles).toHaveClass('has-progress');
      expect(
        Array.from(titles?.children ?? [], (child) => child.textContent.trim()),
      ).toEqual(['progress', 'Slow Horses', 'Silo']);
      expect(screen.getByRole('heading', { level: 4, name: 'Silo' }))
        .toBeVisible();
    });

    it('should render no subtitle row by default', () => {
      const { root } = renderCard();

      expect(cardLines(root)).toEqual([]);
    });

    it('should render two lines under the title, each as a heading', () => {
      const { root } = renderCard({ lines: [subtitle, sort] });

      expect(titleRows(root)).toEqual([
        ['H3', 'Slow Horses'],
        ['H4', 'Silo'],
        ['H4', 'Added 3 days ago'],
      ]);
      expect(root.querySelectorAll('.card-subtitle')).toHaveLength(2);
      expect(cardLines(root)).toEqual(['Silo', 'Added 3 days ago']);
    });

    it('should render one line for one slot', () => {
      const { root } = renderCard({ lines: [subtitle] });

      expect(
        Array.from(
          root.querySelectorAll('.card-subtitle'),
          (element) => [element.tagName, element.textContent],
        ),
      ).toEqual([['H4', 'Silo']]);
    });

    it('should not wrap a line in a link of its own', () => {
      renderCard({ lines: [sort, subtitle] });

      const [plain, linked] = screen.getAllByRole('heading', { level: 4 });
      expect(plain).toHaveTextContent('Added 3 days ago');
      expect(plain?.querySelector('a')).toBeNull();
      expect(plain?.closest('a')).toBeNull();
      expect(linked?.querySelectorAll('a')).toHaveLength(1);
      expect(linked?.closest('a')).toBeNull();
    });

    it('should take a subtitle or one or two lines, never both', () => {
      type Base = Pick<PosterCardProps, 'media' | 'href' | 'image'>;
      type Lines = readonly [Snippet, Snippet];

      expectTypeOf<Base & { subtitle: Snippet }>().toExtend<PosterCardProps>();
      expectTypeOf<Base & { lines: Lines }>().toExtend<PosterCardProps>();
      expectTypeOf<Base & { lines: readonly [Snippet] }>()
        .toExtend<PosterCardProps>();
      expectTypeOf<Base & { subtitle: Snippet; lines: Lines }>().not
        .toExtend<PosterCardProps>();
    });

    it('should take no missing line', () => {
      type Base = Pick<PosterCardProps, 'media' | 'href' | 'image'>;

      expectTypeOf<Base & { lines: readonly [undefined] }>().not
        .toExtend<PosterCardProps>();
      expectTypeOf<Base & { lines: readonly [Snippet, undefined] }>().not
        .toExtend<PosterCardProps>();
    });

    it('should keep the strip before the card is in view', () => {
      const { root } = renderCard({ actions: cardActions });

      expect(root.querySelector('.poster-strip')).not.toBeNull();
    });

    it('should carry the media type', () => {
      const { root } = renderCard({
        media: { type: 'season', show: 'Silo', number: 3 },
      });

      expect(root).toHaveAttribute('data-type', 'season');
    });
  });
});
