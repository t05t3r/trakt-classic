import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { REMOVE_HERETIC } from '$mocks/data/media-actions/REMOVE_HERETIC.ts';
import { REMOVE_HERETIC_FAVORITE } from '$mocks/data/media-actions/REMOVE_HERETIC_FAVORITE.ts';
import { REMOVE_HERETIC_PLAY_PROMPT } from '$mocks/data/media-actions/REMOVE_HERETIC_PLAY_PROMPT.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { itemOfType } from '$test/beds/dashboard/itemOfType.ts';
import { blankCardLines } from '$test/beds/media-card/blankCardLines.ts';
import { cardLines } from '$test/beds/media-card/cardLines.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import UserGridCard from './UserGridCard.svelte';
import type { UserGridCardProps } from './UserGridCardProps.ts';

const LINE = createRawSnippet(() => ({ render: () => '<span>Played</span>' }));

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
    const artKind = (container: HTMLElement) =>
      container.querySelector('.trakt-lazy-image')?.getAttribute('data-kind');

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
      expect(artKind(container)).toBe('fanart');
      expect(cardLines(container)).toEqual(['House of the Dragon', 'Played']);
      expect(screen.getByRole('link', { name: 'House of the Dragon' }))
        .toHaveAttribute('href', '/shows/house-of-the-dragon');
    });

    it.each(['movie', 'show', 'season'] as const)(
      'should keep the poster of a %s card',
      async (type) => {
        const container = await renderCard(itemOfType(type), { art: 'fanart' });

        expect(artKind(container)).toBe('poster');
      },
    );

    it('should keep the poster of an episode card without the art', async () => {
      const container = await renderCard(itemOfType('episode'), {
        lines: [LINE],
      });

      expect(artKind(container)).toBe('poster');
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

  describe('badges', () => {
    it("should ribbon an episode card with its episode's type", async () => {
      await renderCard(itemOfType('episode'));

      expect(screen.getByText('Series Premiere')).toBeInTheDocument();
    });

    it('should draw no ribbon on a movie card', async () => {
      const container = await renderCard(itemOfType('movie'));

      expect(container.querySelector('.trakt-art-ribbon'))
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

    it('should badge a dropped show card', async () => {
      const container = await renderCard(itemOfType('show'), {
        droppedAt: new Date(2026, 2, 4, 21, 5),
      });

      expect(container.querySelector('.trakt-poster-card'))
        .toHaveClass('is-dropped');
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

  describe('fade', () => {
    it.each([true, false])(
      'should mark the card faded: %s',
      async (isFaded) => {
        const container = await renderCard(itemOfType('movie'), { isFaded });

        expect(
          container.querySelector('.trakt-user-grid-card')?.classList
            .contains('is-faded'),
        ).toBe(isFaded);
      },
    );
  });
});
