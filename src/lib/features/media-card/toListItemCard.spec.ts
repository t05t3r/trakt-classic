import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { itemOfType } from '$test/beds/dashboard/itemOfType.ts';
import { describe, expect, it } from 'vitest';
import { toListItemCard } from './toListItemCard.ts';
import { type MediaCardInput, toMediaCard } from './toMediaCard.ts';

const MOVIE = itemOfType('movie');
const SHOW = itemOfType('show');
const SEASON = itemOfType('season');
const EPISODE = itemOfType('episode');

const INPUTS: ReadonlyArray<{ item: ListItem; input: MediaCardInput }> = [
  { item: MOVIE, input: { type: 'movie', movie: MOVIE.entry } },
  { item: SHOW, input: { type: 'show', show: SHOW.entry } },
  { item: SEASON, input: { type: 'season', ...SEASON.entry } },
  { item: EPISODE, input: { type: 'episode', ...EPISODE.entry } },
];

describe('toListItemCard', () => {
  it.each(
    [
      {
        type: 'movie',
        poster: '/img/movies/000/259/852/posters/thumb/edaa502030.jpg.webp',
        posterTitle: 'The Batman',
      },
      {
        type: 'show',
        poster: '/img/shows/000/155/534/posters/thumb/6b6d40b6de.jpg.webp',
        posterTitle: 'Slow Horses',
      },
      {
        type: 'season',
        poster: '/img/seasons/000/456/019/posters/thumb/279e86a7d7.jpg.webp',
        posterTitle: 'Silo',
      },
      {
        type: 'episode',
        poster: '/img/shows/000/154/574/posters/thumb/5fea83a517.jpg.webp',
        posterTitle: 'House of the Dragon',
      },
    ] as const,
  )(
    'should give a $type card its poster and its poster title',
    ({ type, poster, posterTitle }) => {
      const card = toListItemCard(itemOfType(type));

      expect(card.poster.url.thumb).toBe(poster);
      expect(card.posterTitle).toBe(posterTitle);
    },
  );

  it("should give an episode card its screenshot and its episode's type", () => {
    const card = toListItemCard(EPISODE);

    expect(card.screenshot).toEqual({
      src: '/img/episodes/004/735/526/screenshots/thumb/d16aaf0607.jpg.webp',
      alt: 'House of the Dragon 1x01 screenshot',
    });
    expect(card.episodeType).toBe('series_premiere');
  });

  it.each(['movie', 'show', 'season'] as const)(
    'should give a %s card no screenshot and no episode type',
    (type) => {
      const card = toListItemCard(itemOfType(type));

      expect(card).not.toHaveProperty('screenshot');
      expect(card).not.toHaveProperty('episodeType');
    },
  );

  it.each(INPUTS)(
    'should carry the media card of a $item.type for the rest',
    ({ item, input }) => {
      const { poster, posterTitle, screenshot, episodeType, ...rest } =
        toListItemCard(item);

      expect(rest).toEqual(toMediaCard(input));
    },
  );

  it.each(INPUTS)(
    'should map a $item.type given as a media card input to the same card',
    ({ item, input }) => {
      expect(toListItemCard(input)).toEqual(toListItemCard(item));
    },
  );
});
