import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { REMOVE_HERETIC } from '$mocks/data/media-actions/REMOVE_HERETIC.ts';
import { REMOVE_HERETIC_FAVORITE } from '$mocks/data/media-actions/REMOVE_HERETIC_FAVORITE.ts';
import { REMOVE_HERETIC_PLAY_PROMPT } from '$mocks/data/media-actions/REMOVE_HERETIC_PLAY_PROMPT.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { cardArtOf } from '$test/beds/media/cardArtOf.ts';
import { cornerTags } from '$test/beds/media/cornerTags.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { itemOfType } from '$test/beds/dashboard/itemOfType.ts';
import { blankCardLines } from '$test/beds/media-card/blankCardLines.ts';
import { cardLines } from '$test/beds/media-card/cardLines.ts';
import { describeRowFlags } from '$test/beds/media-card/describeRowFlags.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import UserGridCard from './UserGridCard.svelte';
import type { UserGridCardProps } from './UserGridCardProps.ts';

const LINE = createRawSnippet(() => ({ render: () => '<span>Played</span>' }));

const CAPTION = createRawSnippet(() => ({ render: () => '<b>1h 51m</b>' }));

async function renderCard(
  entry: ListItem,
  props: Partial<UserGridCardProps> = {},
) {
  const { container, userLoaded } = renderComponent(UserGridCard, {
    props: { card: toListItemCard(entry), isFaded: false, ...props },
  });
  await userLoaded;

  return container;
}

describe('component: UserGridCard', () => {
  describe('lines', () => {
    it('should set the lines it is given under the title', async () => {
      const container = await renderCard(itemOfType('movie'), {
        lines: [LINE, undefined],
      });

      expect(cardLines(container)).toEqual(['Played']);
      expect(blankCardLines(container)).toHaveLength(1);
    });

    it('should set a line under the show line of an episode card', async () => {
      const entry = itemOfType('episode');
      const card = toListItemCard(entry);
      const container = await renderCard(entry, {
        showHref: card.showHref,
        lines: [LINE],
      });

      expect(cardLines(container)).toEqual(['House of the Dragon', 'Played']);
    });
  });

  describe('fanart', () => {
    it("should draw an episode's screenshot in place of the poster, its show linked under the title", async () => {
      const container = await renderCard(itemOfType('episode'), {
        art: 'fanart',
        lines: [LINE],
      });

      expect(
        screen.getByRole('img', {
          name: 'House of the Dragon 1x01 screenshot',
        }),
      ).toHaveAttribute(
        'src',
        '/img/episodes/004/735/526/screenshots/thumb/d16aaf0607.jpg.webp',
      );
      expect(cardArtOf(container)).toEqual(['fanart']);
      expect(cardLines(container)).toEqual(['House of the Dragon', 'Played']);
      expect(screen.getByRole('link', { name: 'House of the Dragon' }))
        .toHaveAttribute('href', '/shows/house-of-the-dragon');
    });

    it.each(['movie', 'show', 'season'] as const)(
      'should keep the poster of a %s card',
      async (type) => {
        const container = await renderCard(itemOfType(type), { art: 'fanart' });

        expect(cardArtOf(container)).toEqual(['poster']);
      },
    );

    it('should keep the poster of an episode card without the art', async () => {
      const container = await renderCard(itemOfType('episode'), {
        lines: [LINE],
      });

      expect(cardArtOf(container)).toEqual(['poster']);
      expect(cardLines(container)).toEqual(['Played']);
    });
  });

  describe('watch icon', () => {
    it('should keep the remove-all without a history id', async () => {
      await renderCard({
        ...itemOfType('movie'),
        entry: MovieHereticMappedMock,
      });

      const watch = await settledButton(REMOVE_HERETIC);
      await userEvent.click(watch);

      expect(
        await screen.findByText(
          REMOVE_HERETIC_PLAY_PROMPT,
        ),
      ).toBeVisible();
    });
  });

  describe('caption', () => {
    const posterLink = (container: HTMLElement) =>
      assertDefined(container.querySelector('a.poster'), 'No poster link');

    it("should set the caption it is given in the art's corner", async () => {
      const container = await renderCard(itemOfType('movie'), {
        caption: CAPTION,
      });

      expect(cornerTags(posterLink(container))).toEqual(['1h 51m']);
    });

    it('should draw no corner tag on a movie card without a caption', async () => {
      const container = await renderCard(itemOfType('movie'));

      expect(cornerTags(posterLink(container))).toEqual([]);
    });

    it("should set the caption in place of an episode's type", async () => {
      const container = await renderCard(itemOfType('episode'), {
        caption: CAPTION,
      });

      expect(cornerTags(posterLink(container))).toEqual(['1h 51m']);
    });
  });

  describe('badges', () => {
    it("should tag an episode card's art with its episode's type", async () => {
      const container = await renderCard(itemOfType('episode'));

      expect(
        container.querySelector(
          'a.poster .trakt-art-corner-tag .trakt-episode-type-tag',
        ),
      ).toHaveTextContent(/^Series Premiere$/);
    });

    it('should draw no episode type tag on a movie card', async () => {
      const container = await renderCard(itemOfType('movie'));

      expect(container.querySelector('.trakt-episode-type-tag'))
        .not.toBeInTheDocument();
    });

    it("should set the viewer's rating in the corner", async () => {
      await renderCard({
        ...itemOfType('movie'),
        entry: MovieHereticMappedMock,
      });

      expect(
        await screen.findByRole('img', { name: 'Your rating: 10' }),
      ).toBeInTheDocument();
    });

    it('should badge the rank it is given', async () => {
      const container = await renderCard(itemOfType('movie'), { rank: 7 });

      expect(container.querySelector('.trakt-rank-badge'))
        .toHaveTextContent(/^7$/);
    });

    it('should add the favourite quick-icon when asked', async () => {
      await renderCard(
        { ...itemOfType('movie'), entry: MovieHereticMappedMock },
        { favorite: true },
      );

      expect(
        await screen.findByRole('button', {
          name: REMOVE_HERETIC_FAVORITE,
        }),
      ).toHaveAttribute('data-action', 'favorite');
    });
  });

  describeRowFlags(
    '.trakt-poster-card',
    (flags) => renderCard(itemOfType('show'), flags),
  );
});
