import HintHost from '#lib/components/tooltip/HintHost.svelte';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { DROPPED_AT } from '#mocks/data/users/DROPPED_AT.ts';
import { cardActions } from '#test/beds/media/cardActions.ts';
import { fanartCardOf } from '#test/beds/media-card/fanartCardOf.ts';
import { showLineOf } from '#test/beds/media-card/showLineOf.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { controlViewport } from '#test/beds/viewport/controlViewport.ts';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet, tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import FanartCard from './FanartCard.svelte';
import type { FanartCardMedia, FanartCardProps } from './FanartCardProps.ts';

const viewport = controlViewport();

const artLink = () => assertDefined(document.querySelector('a.fanart-link'));

const EPISODE: FanartCardMedia = {
  type: 'episode',
  show: "Widow's Bay",
  season: 1,
  number: 5,
  title: 'What to Expect on Your Trip',
};

const EPISODE_HREF = '/shows/widow-s-bay/seasons/1/episodes/5';

const image = createRawSnippet(() => ({
  render: () =>
    '<img src="/img/fanart.jpg" alt="&quot;The Batman&quot; fanart">',
}));

const episodeImage = createRawSnippet(() => ({
  render: () =>
    '<img src="/img/screenshot.jpg" alt="Widow&#39;s Bay 1x05 screenshot">',
}));

// A placeholder hidden from assistive technology, as a missing image renders.
const placeholder = createRawSnippet(() => ({
  render: () => '<img src="/img/placeholder.svg" alt="" aria-hidden="true">',
}));

const LOGO_SRC = '/img/logo.png';

const logo = createRawSnippet(() => ({
  render: () => `<img src="${LOGO_SRC}" alt="">`,
}));

const caption = createRawSnippet(() => ({
  render: () => '<span class="tag">6 Jul 2026 20:04</span>',
}));

const dateButton = createRawSnippet(() => ({
  render: () => '<button type="button">6 Jul 2026</button>',
}));

const badges = createRawSnippet(() => ({
  render: () => '<div class="corner">6</div>',
}));

function renderCard(props: Partial<FanartCardProps> = {}) {
  render(HintHost);
  const { container } = render(FanartCard, {
    props: {
      media: { type: 'movie', title: 'The Batman', year: 2022 },
      href: '/movies/the-batman-2022',
      image: props.media?.type === 'episode' ? episodeImage : image,
      ...props,
    },
  });

  const root = fanartCardOf(container);

  return { root, fanart: assertDefined(root.querySelector('.fanart')) };
}

describe('component: FanartCard', () => {
  describe('dropped', () => {
    it('should mark a dropped card, to grey its art, and badge the date inside the art link', () => {
      const { root } = renderCard({
        media: { type: 'show', title: 'Slow Horses' },
        href: '/shows/slow-horses',
        droppedAt: DROPPED_AT,
      });

      expect(root).toHaveClass('is-dropped');
      expect(artLink()).toContainElement(
        screen.getByRole('img', { name: /^Dropped on/ }),
      );
    });

    it('should leave a card without a drop date unmarked and unbadged', () => {
      const { root } = renderCard();

      expect(root).not.toHaveClass('is-dropped');
      expect(screen.queryByRole('img', { name: /^Dropped on/ })).toBeNull();
    });

    it("should name a dropped card's art link by its title, then the drop date", () => {
      renderCard({
        media: { type: 'show', title: 'Slow Horses' },
        href: '/shows/slow-horses',
        droppedAt: DROPPED_AT,
      });

      expect(artLink()).toHaveAccessibleName(
        'Slow Horses Dropped on 1 Feb 2024 12:00',
      );
    });

    it('should name the art link of a card that is not dropped by its title alone', () => {
      renderCard({
        media: { type: 'show', title: 'Slow Horses' },
        href: '/shows/slow-horses',
      });

      expect(artLink()).toHaveAccessibleName('Slow Horses');
    });
  });

  describe('titles', () => {
    it('should title a movie with its year after the name, linked to the movie', () => {
      const { root } = renderCard();

      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toHaveTextContent('The Batman 2022');
      // The part a hover underlines.
      expect(title.querySelector('.title-name')).toHaveTextContent(
        /^The Batman$/,
      );
      expect(title.querySelector('.year')).toHaveTextContent('2022');
      expect(title.querySelector('a')).toHaveAttribute(
        'href',
        '/movies/the-batman-2022',
      );
      expect(showLineOf(root)).toBeNull();
    });

    it('should title a movie without a year by its name alone', () => {
      renderCard({ media: { type: 'movie', title: 'The Batman' } });

      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toHaveTextContent(/^The Batman$/);
      expect(title.querySelector('.year')).toBeNull();
    });

    it("should title an episode with its number in bold, under its show's name", () => {
      const { root } = renderCard({ media: EPISODE, href: EPISODE_HREF });

      const title = screen.getByRole('heading', { level: 3 });
      expect(title.querySelector('b')).toHaveTextContent('1x05');
      expect(title.querySelector('.title-name')).toHaveTextContent(
        '1x05 What to Expect on Your Trip',
      );
      expect(title.querySelector('a')).toHaveAttribute('href', EPISODE_HREF);
      expect(showLineOf(root)).toHaveTextContent("Widow's Bay");
    });

    it.each(
      [
        ['without a logo', {}],
        ['under a logo, which hides the show line', { variant: 'logo', logo }],
      ] as const,
    )(
      "should name an episode's heading by its show and the episode, %s",
      (_, props) => {
        renderCard({
          media: EPISODE,
          href: EPISODE_HREF,
          showHref: '/shows/widow-s-bay',
          ...props,
        });

        expect(screen.getByRole('heading', { level: 3 })).toHaveAccessibleName(
          "Widow's Bay 1x05 What to Expect on Your Trip",
        );
      },
    );

    it("should link an episode's show name to the show", () => {
      const { root } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showHref: '/shows/widow-s-bay',
      });

      expect(showLineOf(root)?.querySelector('a')).toHaveAttribute(
        'href',
        '/shows/widow-s-bay',
      );
    });

    it("should keep an episode's show line out of the outline, the title its one heading", () => {
      const { root } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showHref: '/shows/widow-s-bay',
      });

      expect(showLineOf(root)).toHaveTextContent("Widow's Bay");
      expect(screen.getAllByRole('heading')).toEqual([
        screen.getByRole('heading', { level: 3 }),
      ]);
    });

    it("should leave an episode's show name unlinked without a show link", () => {
      const { root } = renderCard({ media: EPISODE, href: EPISODE_HREF });

      const show = assertDefined(showLineOf(root));
      expect(show).toHaveTextContent("Widow's Bay");
      expect(show.querySelector('a')).toBeNull();
    });

    it("should leave an episode's show line out when asked never to show it, keeping the show in the tooltip", async () => {
      stubClientRects();
      const { root, fanart } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showHref: '/shows/widow-s-bay',
        showLine: 'never',
      });

      expect(showLineOf(root)).toBeNull();
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
        '1x05 What to Expect on Your Trip',
      );
      expect(await hoverTooltipLines(fanart, artLink())).toEqual([
        "Widow's Bay",
        '1x05 "What to Expect on Your Trip"',
      ]);
      expect(root).toHaveAttribute('data-show-line', 'never');
    });

    it('should title a show with its year after the name, linked to the show, and no show line', async () => {
      stubClientRects();
      const { root, fanart } = renderCard({
        media: { type: 'show', title: 'I Will Find You', year: 2026 },
        href: '/shows/i-will-find-you',
      });

      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toHaveTextContent('I Will Find You 2026');
      expect(title.querySelector('.year')).toHaveTextContent('2026');
      expect(title.querySelector('a')).toHaveAttribute(
        'href',
        '/shows/i-will-find-you',
      );
      expect(showLineOf(root)).toBeNull();
      expect(await hoverTooltipLines(fanart, artLink())).toEqual([
        'I Will Find You (2026)',
      ]);
    });

    it('should title a show without a year by its name alone', () => {
      renderCard({
        media: { type: 'show', title: 'I Will Find You' },
        href: '/shows/i-will-find-you',
      });

      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toHaveTextContent(/^I Will Find You$/);
      expect(title.querySelector('.year')).toBeNull();
    });
  });

  // Hiding the show line off phones is CSS keyed on this attribute.
  describe('show line option', () => {
    it("should show an episode's show line at every width by default", () => {
      const { root } = renderCard({ media: EPISODE, href: EPISODE_HREF });

      expect(showLineOf(root)).toHaveTextContent("Widow's Bay");
      expect(root).toHaveAttribute('data-show-line', 'always');
    });

    it("should mark an episode's show line for phones only when asked, still rendering it first in the title's heading", () => {
      const { root } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showLine: 'phone',
      });

      const show = showLineOf(root);
      expect(show).toHaveTextContent("Widow's Bay");
      expect(screen.getByRole('heading', { level: 3 }).firstElementChild)
        .toBe(show);
      expect(root).toHaveAttribute('data-show-line', 'phone');
    });
  });

  describe('tooltip', () => {
    it.each<[string, FanartCardMedia, ReadonlyArray<string>]>([
      [
        'movie',
        { type: 'movie', title: 'The Batman', year: 2022 },
        ['The Batman (2022)'],
      ],
      [
        'movie without a year',
        { type: 'movie', title: 'The Batman' },
        ['The Batman'],
      ],
      [
        'show',
        { type: 'show', title: 'Slow Horses', year: 2022 },
        ['Slow Horses (2022)'],
      ],
      [
        'show without a year',
        { type: 'show', title: 'Slow Horses' },
        ['Slow Horses'],
      ],
      [
        'episode',
        { ...EPISODE, showYear: 2026 },
        ["Widow's Bay (2026)", '1x05 "What to Expect on Your Trip"'],
      ],
      [
        "episode without its show's year",
        EPISODE,
        ["Widow's Bay", '1x05 "What to Expect on Your Trip"'],
      ],
    ])(
      'should show one tooltip over the art box and its link of a %s card',
      async (_, media, tooltip) => {
        stubClientRects();
        const { fanart } = renderCard({ media });

        expect(await hoverTooltipLines(fanart, artLink())).toEqual(tooltip);
        expect(fanart).not.toHaveAttribute('title');
        expect(fanart.querySelector('a.fanart-link'))
          .not.toHaveAttribute('title');
      },
    );

    it('should add no tab stop before the art link, and open on its focus, describing it', async () => {
      stubClientRects();
      const { fanart } = renderCard();

      await userEvent.tab();

      expect(artLink()).toHaveFocus();
      await waitFor(() =>
        expect(artLink()).toHaveAccessibleDescription('The Batman (2022)')
      );
      expect(fanart).not.toHaveAttribute('aria-describedby');
    });

    it("should stay shut on the focus of a date and of the show's link, the card's other stops", async () => {
      stubClientRects();
      renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showHref: '/shows/widow-s-bay',
        caption: dateButton,
      });
      await userEvent.tab();
      await waitFor(() =>
        expect(artLink()).toHaveAttribute('aria-describedby')
      );

      const others = [
        screen.getByRole('button', { name: '6 Jul 2026' }),
        screen.getByRole('link', { name: "Widow's Bay" }),
      ];
      for (const stop of others) {
        await userEvent.tab();

        expect(stop).toHaveFocus();
        await waitNegativeClaim();
        expect(document.querySelector('.trakt-tooltip')).toBeNull();
      }

      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it('should keep its title a link, out of the tab order', () => {
      renderCard();

      const title = screen.getByRole('heading', { level: 3 });
      expect(within(title).getByRole('link', { name: 'The Batman 2022' }))
        .toHaveAttribute('tabindex', '-1');
    });

    it.each([['has a name', image], ['has no name', placeholder]])(
      "should name the art link by the card's title when its image %s",
      (_, artImage) => {
        renderCard({ image: artImage });

        expect(artLink()).toHaveAccessibleName('The Batman');
      },
    );

    it("should name an episode's art link by the episode's title", () => {
      renderCard({ media: EPISODE, href: EPISODE_HREF });

      expect(artLink()).toHaveAccessibleName(
        '1x05 What to Expect on Your Trip',
      );
    });
  });

  describe('slots', () => {
    it('should set the image inside the link to the item and the badges on the art before it', () => {
      const { fanart } = renderCard({ badges });

      const link = fanart.querySelector('a.fanart-link');
      expect(link).toHaveAttribute('href', '/movies/the-batman-2022');
      expect(link?.querySelector('img')).not.toBeNull();
      expect(link?.querySelector('.corner')).toBeNull();
      expect(link?.previousElementSibling).toHaveClass('corner');
    });

    it('should set the caption on the art before the titles, outside both links', () => {
      const { fanart } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showHref: '/shows/widow-s-bay',
        caption,
      });

      const titles = fanart.querySelector('.titles');
      const tag = screen.getByText('6 Jul 2026 20:04');
      expect(titles?.firstElementChild).toContainElement(tag);
      expect(tag.closest('a')).toBeNull();
    });

    it('should leave the caption line out without a caption', () => {
      const { fanart } = renderCard();

      expect(fanart.querySelector('.caption')).toBeNull();
    });

    it('should carry the media type', () => {
      const { root } = renderCard({ media: EPISODE, href: EPISODE_HREF });

      expect(root).toHaveAttribute('data-type', 'episode');
    });
  });

  // Dimming the art is CSS keyed on this attribute.
  describe('logo variant', () => {
    it('should leave the art undimmed by default', () => {
      const { root } = renderCard();

      expect(root).not.toHaveAttribute('data-variant');
    });

    it("should dim the art, set the logo inside the art link and keep an episode's show line for screen readers only, unlinked", () => {
      const { root } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        showHref: '/shows/widow-s-bay',
        variant: 'logo',
        logo,
      });

      expect(root).toHaveAttribute('data-variant', 'logo');
      expect(artLink().querySelector('.media-logo img'))
        .toHaveAttribute('src', LOGO_SRC);
      const show = assertDefined(showLineOf(root));
      expect(show).toHaveTextContent("Widow's Bay");
      expect(show).toHaveClass('is-visually-hidden');
      expect(show.querySelector('a')).toBeNull();
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
        '1x05 What to Expect on Your Trip',
      );
    });

    it("should dim the art of a card with no logo and keep an episode's show line", () => {
      const { root } = renderCard({
        media: EPISODE,
        href: EPISODE_HREF,
        variant: 'logo',
      });

      expect(root).toHaveAttribute('data-variant', 'logo');
      expect(artLink().querySelector('.media-logo')).toBeNull();
      const show = showLineOf(root);
      expect(show).toHaveTextContent("Widow's Bay");
      expect(show).not.toHaveClass('is-visually-hidden');
    });
  });

  describe('viewport gate', () => {
    it('should keep the strip and hold the actions back until the card is in view', async () => {
      const { root } = renderCard({ actions: cardActions });

      expect(root.querySelector('.fanart-strip')).not.toBeNull();
      expect(screen.queryByRole('button', { name: 'Mark as watched' }))
        .toBeNull();

      viewport.enter(root);
      await tick();

      expect(screen.getByRole('button', { name: 'Mark as watched' }))
        .toBeVisible();
    });
  });
});
