import {
  type DiscoverCardInput,
  toDiscoverCard,
} from '$lib/features/discover/toDiscoverCard.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import type { HideTarget } from '$lib/features/media-actions/stores/useHideRecommendation.ts';
import { HERETIC_HIDE_TARGET } from '$mocks/data/media-actions/HERETIC_HIDE_TARGET.ts';
import { REMOVE_HERETIC_FAVORITE } from '$mocks/data/media-actions/REMOVE_HERETIC_FAVORITE.ts';
import { MoviesBoxOfficeMappedMock } from '$mocks/data/movies/mapped/MoviesBoxOfficeMappedMock.ts';
import { MoviesAnticipatedMappedMock } from '$mocks/data/movies/mapped/MoviesAnticipatedMappedMock.ts';
import { MoviesFavoritedMappedMock } from '$mocks/data/movies/mapped/MoviesFavoritedMappedMock.ts';
import { MoviesPopularMappedMock } from '$mocks/data/movies/mapped/MoviesPopularMappedMock.ts';
import { MoviesTrendingMappedMock } from '$mocks/data/movies/mapped/MoviesTrendingMappedMock.ts';
import { MoviesWatchedMappedMock } from '$mocks/data/movies/mapped/MoviesWatchedMappedMock.ts';
import { ShowsAnticipatedMappedMock } from '$mocks/data/shows/mapped/ShowsAnticipatedMappedMock.ts';
import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { ShowsTrendingMappedMock } from '$mocks/data/shows/mapped/ShowsTrendingMappedMock.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { captionLine } from '$test/beds/media-card/captionLine.ts';
import { captionTagColors } from '$test/beds/media-card/captionTagColors.ts';
import { captionTags } from '$test/beds/media-card/captionTags.ts';
import { captionTextOutsideTags } from '$test/beds/media-card/captionTextOutsideTags.ts';
import { describeRowFlags } from '$test/beds/media-card/describeRowFlags.ts';
import { within } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import DiscoverCard from './DiscoverCard.svelte';

// The list icon renders only once the device layout is known.
const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

const TRENDING_HERETIC: DiscoverCardInput = {
  kind: 'trending',
  entry: assertDefined(MoviesTrendingMappedMock.at(0)),
};

const RECOMMENDED_HERETIC: DiscoverCardInput = {
  kind: 'recommendations',
  entry: assertDefined(RecommendedMoviesMappedMock.at(0)),
};

const ANTICIPATED_HERETIC = assertDefined(MoviesAnticipatedMappedMock.at(0));

async function renderCard(
  { input, isFaded = false, droppedAt, hide }: {
    input: DiscoverCardInput;
    isFaded?: boolean;
    droppedAt?: Date;
    hide?: HideTarget;
  },
) {
  const { container, userLoaded } = renderComponent(DiscoverCard, {
    props: { card: toDiscoverCard(input), isFaded, droppedAt, hide },
  });
  await userLoaded;

  return container;
}

describe('component: DiscoverCard', () => {
  beforeEach(() => setLayout('desktop'));

  it('should caption a trending card with its watchers, grouped, on an accent tag', async () => {
    const card = await renderCard({ input: TRENDING_HERETIC });

    expect(captionTags(card)).toEqual(['127,434 watchers']);
    expect(captionTagColors(card)).toEqual(['accent']);
  });

  it('should caption an anticipated card with its lists on a list tag, then its release date on an accent tag, as plain text', async () => {
    const card = await renderCard({
      input: { kind: 'anticipated', entry: ANTICIPATED_HERETIC },
    });

    expect(captionTags(card)).toEqual(['127,434 lists', '8 November 2024']);
    expect(captionTagColors(card)).toEqual(['list', 'accent']);
    expect(within(captionLine(card)).queryByRole('button')).toBeNull();
  });

  it("should date an anticipated show by its first air time in the viewer's zone", async () => {
    setTimeZone('America/New_York');

    const card = await renderCard({
      input: {
        kind: 'anticipated',
        entry: assertDefined(ShowsAnticipatedMappedMock.at(0)),
      },
    });

    expect(captionTags(card)).toEqual(['127,434 lists', '4 May 2023']);
  });

  it('should leave the release date out of an anticipated card with none', async () => {
    const card = await renderCard({
      input: {
        kind: 'anticipated',
        entry: { ...ANTICIPATED_HERETIC, releaseDate: new Date(MAX_DATE) },
      },
    });

    expect(captionTags(card)).toEqual(['127,434 lists']);
  });

  it('should caption a watched card with its watchers on an accent tag, then its plays on a generic tag, both grouped', async () => {
    const card = await renderCard({
      input: {
        kind: 'watched',
        entry: assertDefined(MoviesWatchedMappedMock.at(0)),
      },
    });

    expect(captionTags(card)).toEqual(['4,821 watchers', '6,013 plays']);
    expect(captionTagColors(card)).toEqual(['accent', 'generic']);
  });

  it.each<{ input: DiscoverCardInput; captions: ReadonlyArray<string> }>([
    {
      input: {
        kind: 'watched',
        entry: {
          ...assertDefined(MoviesWatchedMappedMock.at(0)),
          watchers: 1,
          plays: 1,
        },
      },
      captions: ['1 watcher', '1 play'],
    },
    {
      input: {
        kind: 'anticipated',
        entry: { ...ANTICIPATED_HERETIC, score: 1 },
      },
      captions: ['1 list', '8 November 2024'],
    },
  ])(
    'should caption a card of the $input.kind list with counts of one in the singular',
    async ({ input, captions }) => {
      expect(captionTags(await renderCard({ input }))).toEqual(captions);
    },
  );

  it("should seat each pair of caption tags with nothing between them, so a tag's own end margin is the whole gap", async () => {
    const watched = await renderCard({
      input: {
        kind: 'watched',
        entry: assertDefined(MoviesWatchedMappedMock.at(0)),
      },
    });
    const anticipated = await renderCard({
      input: { kind: 'anticipated', entry: ANTICIPATED_HERETIC },
    });

    expect(captionTags(watched)).toHaveLength(2);
    expect(captionTextOutsideTags(watched)).toBe('');
    expect(captionTags(anticipated)).toHaveLength(2);
    expect(captionTextOutsideTags(anticipated)).toBe('');
  });

  it('should caption a favorited card with the people who favorited it, grouped, on a favorite tag', async () => {
    const card = await renderCard({
      input: {
        kind: 'favorited',
        entry: assertDefined(MoviesFavoritedMappedMock.at(0)),
      },
    });

    expect(captionTags(card)).toEqual(['2,210 people favorited']);
    expect(captionTagColors(card)).toEqual(['favorite']);
  });

  it.each([
    { revenue: 29000000, caption: '$29,000,000' },
    { revenue: 119318775, caption: '$119,318,775' },
  ])(
    'should caption a box office card with its revenue in dollars, grouped, on an accent tag: $caption',
    async ({ revenue, caption }) => {
      const card = await renderCard({
        input: {
          kind: 'boxoffice',
          entry: {
            ...assertDefined(MoviesBoxOfficeMappedMock.at(0)),
            revenue,
          },
        },
      });

      expect(captionTags(card)).toEqual([caption]);
      expect(captionTagColors(card)).toEqual(['accent']);
    },
  );

  it('should give a popular card no caption', async () => {
    const card = await renderCard({
      input: {
        kind: 'popular',
        entry: assertDefined(MoviesPopularMappedMock.at(0)),
      },
    });

    expect(card.querySelector('.trakt-fanart-card')).toBeInTheDocument();
    expect(card.querySelector('.caption')).toBeNull();
  });

  it('should give the card the favourite icon', async () => {
    const card = await renderCard({ input: TRENDING_HERETIC });

    await settledButton(REMOVE_HERETIC_FAVORITE, card);
    expect(card.querySelectorAll('.trakt-quick-icon')).toHaveLength(3);
  });

  it('should give a recommendation card the hide icon after the favourite when given the recommendation to hide', async () => {
    const card = await renderCard({
      input: RECOMMENDED_HERETIC,
      hide: HERETIC_HIDE_TARGET,
    });

    await settledButton(REMOVE_HERETIC_FAVORITE, card);
    expect(
      [...card.querySelectorAll<HTMLElement>('.trakt-quick-icon')].map((icon) =>
        icon.dataset.action
      ),
    ).toEqual(['watch', 'list', 'favorite', 'hide']);
  });

  describeRowFlags('.trakt-fanart-card', (flags) =>
    renderCard({
      input: {
        kind: 'trending',
        entry: assertDefined(ShowsTrendingMappedMock.at(0)),
      },
      ...flags,
    }));
});
