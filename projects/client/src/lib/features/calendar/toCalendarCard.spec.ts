import { SILO_CALENDAR_EPISODE } from '$test/beds/calendar/SILO_CALENDAR_EPISODE.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { describe, expect, it } from 'vitest';
import { toCalendarCard } from './toCalendarCard.ts';

describe('toCalendarCard', () => {
  it("should give an episode its show's fanart and logo", () => {
    const card = toCalendarCard(SILO_CALENDAR_EPISODE);

    expect(card.media).toEqual(expect.objectContaining({
      type: 'episode',
      season: 1,
      number: 1,
      title: 'Freedom Day',
    }));
    expect(card.fanart).toEqual({
      src: '/img/shows/000/180/770/fanarts/thumb/80d39f8578.jpg.webp',
      alt: '"Silo" fanart',
    });
    expect(card.logo).toBe(
      '/img/shows/000/180/770/logos/medium/b0c9a10541.png.webp',
    );
  });

  it("should hold an episode's tags as data: its type, air time and network", () => {
    expect(toCalendarCard(SILO_CALENDAR_EPISODE).tags).toEqual({
      episodeType: 'series_premiere',
      airsAt: new Date('2026-07-06T12:00:00.000Z'),
      network: 'Apple TV+',
    });
  });

  it('should give an episode whose show has no logo no logo, keeping the fanart', () => {
    const card = toCalendarCard({
      ...SILO_CALENDAR_EPISODE,
      show: { ...SILO_CALENDAR_EPISODE.show, logo: undefined },
    });

    expect(card.logo).toBeUndefined();
    expect(card.fanart.alt).toBe('"Silo" fanart');
  });

  it('should give a movie its title and year, its fanart and logo, and no tags', () => {
    const card = toCalendarCard(movieOn(3, '2026-07-09'));

    expect(card.media).toEqual({ type: 'movie', title: 'Heretic', year: 2024 });
    expect(card.href).toBe('/movies/heretic-2024');
    expect(card.fanart).toEqual({
      src: '/img/movies/000/916/302/fanarts/thumb/626327d7b4.jpg.webp',
      alt: '"Heretic" fanart',
    });
    expect(card.logo).toBe(
      '/img/movies/000/916/302/logos/medium/36726904e9.png.webp',
    );
    expect(card.tags).toBeUndefined();
  });
});
