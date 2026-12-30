import type { Person } from '$lib/requests/models/Person.ts';

export const MattDamonMappedMock: Person = {
  id: 4696,
  key: 'person-4696',
  slug: 'matt-damon',
  imdb: 'nm0000354',
  tmdbId: 1892,
  name: 'Matt Damon',
  biography:
    'Matt Damon is an American actor, producer, and screenwriter. He gained prominence in 1997 when he and Ben Affleck wrote and starred in [*Good Will Hunting*](https://app.trakt.tv/movies/good-will-hunting-1997), earning them an Academy Award for Best Original Screenplay.',
  department: 'acting',
  gender: 'male',
  birthplace: 'Boston, Massachusetts, USA',
  homepage: undefined,
  height: 177.8000030517578,
  birthday: new Date(1970, 9, 8),
  deathDate: null,
  headshot: {
    url: {
      medium: '/img/people/4696/medium/headshot.webp',
      thumb: '/img/people/4696/thumb/headshot.webp',
      full: '/img/people/4696/full/headshot.webp',
    },
  },
  fanart: {
    url: {
      medium: '/img/people/4696/medium/fanart.webp',
      thumb: '/img/people/4696/thumb/fanart.webp',
      full: '/img/people/4696/full/fanart.webp',
    },
  },
  social: {
    wikipedia: { page: 'Matt_Damon', language: 'en' },
    instagram: 'matt_damon_official',
    wikidata: 'Q175535',
  },
};
