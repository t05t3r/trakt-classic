import type { PersonResponse } from '@trakt/api';

export const MattDamonResponseMock: PersonResponse = {
  ids: { imdb: 'nm0000354', slug: 'matt-damon', tmdb: 1892, trakt: 4696 },
  name: 'Matt Damon',
  death: null,
  gender: 'male',
  height: 177.8000030517578,
  images: {
    fanart: ['media.trakt.tv/people/4696/medium/fanart.webp'],
    headshot: ['media.trakt.tv/people/4696/medium/headshot.webp'],
  },
  birthday: '1970-10-08',
  homepage: null,
  biography:
    'Matt Damon is an American actor, producer, and screenwriter. He gained prominence in 1997 when he and Ben Affleck wrote and starred in [*Good Will Hunting*](https://app.trakt.tv/movies/good-will-hunting-1997), earning them an Academy Award for Best Original Screenplay.',
  birthplace: 'Boston, Massachusetts, USA',
  social_ids: {
    tiktok: null,
    twitter: null,
    youtube: null,
    facebook: null,
    wikidata: 'Q175535',
    instagram: 'matt_damon_official',
    wikipedia: 'Matt_Damon',
    wikipedia_language: 'en',
  },
  updated_at: '2026-12-08T09:08:53.000Z',
  known_for_department: 'acting',
};
