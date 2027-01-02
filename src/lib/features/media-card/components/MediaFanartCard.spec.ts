import { toEpisodeScreenshot } from '#lib/features/media-card/toEpisodeScreenshot.ts';
import { toMediaCard } from '#lib/features/media-card/toMediaCard.ts';
import { toMediaFanart } from '#lib/features/media-card/toMediaFanart.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { REMOVE_HERETIC } from '#mocks/data/media-actions/REMOVE_HERETIC.ts';
import { REMOVE_SILO } from '#mocks/data/media-actions/REMOVE_SILO.ts';
import { REMOVE_SILO_FAVORITE } from '#mocks/data/media-actions/REMOVE_SILO_FAVORITE.ts';
import { SILO_HIDE_TARGET } from '#mocks/data/media-actions/SILO_HIDE_TARGET.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloLastEpisodeMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloLastEpisodeMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { SILO_FIRST_EPISODE } from '#mocks/data/summary/shows/silo/SILO_FIRST_EPISODE.ts';
import { DROPPED_AT } from '#mocks/data/users/DROPPED_AT.ts';
import { HISTORY_ID } from '#mocks/data/users/HISTORY_ID.ts';
import { settledButton } from '#test/beds/buttons/settledButton.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { hideLabel } from '#test/beds/media-actions/hideLabel.ts';
import { fanartCardOf } from '#test/beds/media-card/fanartCardOf.ts';
import { showLineOf } from '#test/beds/media-card/showLineOf.ts';
import { fireEvent, screen, waitFor, within } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import MediaFanartCard from './MediaFanartCard.svelte';
import type { MediaFanartCardProps } from './MediaFanartCardProps.ts';

const HERETIC: MediaFanartCardProps = {
  card: toMediaCard({ type: 'movie', movie: MovieHereticMappedMock }),
  fanart: toMediaFanart(MovieHereticMappedMock),
};

const SILO_EPISODE: MediaFanartCardProps = {
  card: toMediaCard({
    type: 'episode',
    show: ShowSiloMappedMock,
    episode: SILO_FIRST_EPISODE,
  }),
  fanart: toEpisodeScreenshot({
    show: ShowSiloMappedMock,
    episode: SILO_FIRST_EPISODE,
  }),
};

const SILO_SHOW: MediaFanartCardProps = {
  card: toMediaCard({ type: 'show', show: ShowSiloMappedMock }),
  fanart: toMediaFanart(ShowSiloMappedMock),
};

const SILO_LOGO = assertDefined(ShowSiloMappedMock.logo).url.medium;
const OTHER_LOGO: typeof SILO_LOGO = '/img/other-logo.png';

const caption = createRawSnippet(() => ({
  render: () => '<span class="tag">Ended</span>',
}));

// The list icon renders only once the device layout is known.
const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

async function renderCard(props: MediaFanartCardProps) {
  const { container, userLoaded, rerender } = renderComponent(
    MediaFanartCard,
    { props },
  );
  await userLoaded;
  const cardNow = () => fanartCardOf(container);

  return { card: cardNow(), cardNow, rerender };
}

function iconCount(card: HTMLElement) {
  return card.querySelectorAll('.trakt-quick-icon').length;
}

describe('component: MediaFanartCard', () => {
  beforeEach(() => setLayout('desktop'));

  describe.each([
    {
      kind: 'movie',
      props: HERETIC,
      title: 'Heretic 2024',
      href: '/movies/heretic-2024',
      artName: 'Heretic',
      rating: 'Your rating: 10',
      watch: REMOVE_HERETIC,
    },
    {
      kind: 'episode',
      props: SILO_EPISODE,
      title: '1x01 Freedom Day',
      href: '/shows/silo/seasons/1/episodes/1',
      artName: '1x01 Freedom Day',
      rating: 'Your rating: 10',
      watch: 'Mark "Freedom Day" as watched',
    },
    {
      kind: 'show',
      props: SILO_SHOW,
      title: 'Silo 2023',
      href: '/shows/silo',
      artName: 'Silo',
      rating: 'Your rating: 9',
      watch: REMOVE_SILO,
    },
  ])('for a $kind', ({ kind, props, title, href, artName, rating, watch }) => {
    it('should title the card, linked to its page, over its fanart', async () => {
      const { card } = await renderCard(props);

      expect(card).toHaveAttribute('data-type', kind);
      const heading = within(card).getByRole('heading', { level: 3 });
      expect(within(heading).getByRole('link', { name: title }))
        .toHaveAttribute('href', href);
      const artLink = card.querySelector('a.fanart-link');
      expect(artLink).toHaveAccessibleName(artName);
      expect(artLink).toHaveAttribute('href', href);
    });

    it("should show the viewer's rating in the corner", async () => {
      const { card } = await renderCard(props);

      expect(await within(card).findByRole('img', { name: rating }))
        .toBeInTheDocument();
    });

    it('should give the card the full-size watch and list icons with the community rating', async () => {
      const { card } = await renderCard(props);

      await settledButton(watch, card);
      expect(iconCount(card)).toBe(2);
      expect(card.querySelector('.trakt-quick-actions'))
        .toHaveAttribute('data-size', 'full');
      expect(card.querySelector('.trakt-community-rating'))
        .toHaveAttribute('data-variant', 'default');
    });
  });

  it("should link an episode's show line to the show by default", async () => {
    const { card } = await renderCard(SILO_EPISODE);

    expect(showLineOf(card)?.querySelector('a'))
      .toHaveAttribute('href', '/shows/silo');
    expect(card).toHaveAttribute('data-show-line', 'always');
  });

  it('should pass the show line option to the card', async () => {
    const { card } = await renderCard({
      ...SILO_EPISODE,
      showLine: 'phone',
    });

    expect(card).toHaveAttribute('data-show-line', 'phone');
  });

  it('should leave the art undimmed, with no logo, by default', async () => {
    const { card } = await renderCard(SILO_EPISODE);

    expect(card).not.toHaveAttribute('data-variant');
    expect(card.querySelector('.media-logo')).toBeNull();
  });

  it('should dim the art and set the logo, a lazy image with no name, in the art link, the show line kept for screen readers only, unlinked', async () => {
    const { card } = await renderCard({
      ...SILO_EPISODE,
      variant: 'logo',
      logo: SILO_LOGO,
    });

    expect(card).toHaveAttribute('data-variant', 'logo');
    const logo = card.querySelector('a.fanart-link .media-logo img');
    expect(logo).toHaveAttribute('src', SILO_LOGO);
    expect(logo).toHaveAttribute('alt', '');
    expect(logo).toHaveAttribute('loading', 'lazy');
    const show = assertDefined(showLineOf(card));
    expect(show).toHaveTextContent('Silo');
    expect(show).toHaveClass('is-visually-hidden');
    expect(show.querySelector('a')).toBeNull();
  });

  it("should show a card's show line, linked, once its logo fails to load, and try a new logo", async () => {
    const props: MediaFanartCardProps = {
      ...SILO_EPISODE,
      variant: 'logo',
      logo: SILO_LOGO,
    };
    const { card, rerender } = await renderCard(props);
    const logo = () => card.querySelector('.media-logo img');
    const showLink = () => showLineOf(card)?.querySelector('a');

    await fireEvent.error(assertDefined(logo()));

    expect(logo()).toBeNull();
    expect(showLineOf(card)).not.toHaveClass('is-visually-hidden');
    expect(showLink()).toHaveAttribute('href', '/shows/silo');
    expect(card).toHaveAttribute('data-variant', 'logo');

    await rerender({ ...props, logo: OTHER_LOGO });

    expect(logo()).toHaveAttribute('src', OTHER_LOGO);
    expect(showLineOf(card)).toHaveClass('is-visually-hidden');

    await rerender(props);

    expect(logo()).toBeNull();
  });

  it('should leave the community rating out of the strip when asked', async () => {
    const { card } = await renderCard({ ...SILO_EPISODE, isHeartHidden: true });

    await settledButton('Mark "Freedom Day" as watched', card);
    expect(iconCount(card)).toBe(2);
    expect(card.querySelector('.trakt-community-rating')).toBeNull();
  });

  describe('dropped', () => {
    it('should badge a show card with the date it was dropped', async () => {
      const { card } = await renderCard({
        ...SILO_SHOW,
        droppedAt: DROPPED_AT,
      });

      expect(card).toHaveClass('is-dropped');
      expect(within(card).getByRole('img', { name: /^Dropped on/ }))
        .toBeInTheDocument();
    });

    it('should badge no movie card', async () => {
      const { card } = await renderCard({ ...HERETIC, droppedAt: DROPPED_AT });

      expect(card).not.toHaveClass('is-dropped');
      expect(within(card).queryByRole('img', { name: /^Dropped on/ }))
        .toBeNull();
    });
  });

  it('should set the caption above the titles', async () => {
    const { card } = await renderCard({ ...SILO_SHOW, caption });

    expect(card.querySelector('.titles .caption')).toHaveTextContent('Ended');
  });

  it("should add the favourite icon, for an episode its show's, when asked", async () => {
    const { card } = await renderCard({ ...SILO_EPISODE, favorite: true });

    await settledButton(REMOVE_SILO_FAVORITE, card);
    expect(iconCount(card)).toBe(3);
  });

  it('should add the hide icon when given the recommendation to hide', async () => {
    const { card } = await renderCard({ ...SILO_SHOW, hide: SILO_HIDE_TARGET });

    expect(
      await within(card).findByRole('button', { name: hideLabel('Silo') }),
    ).toBeVisible();
  });

  it("should hand a Play's history id to the strip, whose watch removes that Play", async () => {
    const { card } = await renderCard({ ...HERETIC, historyId: HISTORY_ID });

    expect(await settledButton(REMOVE_HERETIC, card))
      .toBeVisible();
  });

  // The viewer rated Silo and watched some of it, but neither rated nor watched its 1x10.
  it('should give a new Target its own rating and strip, keyed on the Target', async () => {
    const { card, cardNow, rerender } = await renderCard(SILO_SHOW);
    await within(card).findByRole('img', { name: 'Your rating: 9' });
    await settledButton(REMOVE_SILO, card);

    await rerender({
      card: toMediaCard({
        type: 'episode',
        show: ShowSiloMappedMock,
        episode: ShowSiloLastEpisodeMappedMock,
      }),
      fanart: toEpisodeScreenshot({
        show: ShowSiloMappedMock,
        episode: ShowSiloLastEpisodeMappedMock,
      }),
    });

    expect(await settledButton('Mark "Outside" as watched', cardNow()))
      .toBeVisible();
    await waitFor(() =>
      expect(screen.queryByRole('img', { name: /^Your rating/ })).toBeNull()
    );
  });
});
