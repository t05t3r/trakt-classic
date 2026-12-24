import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MovieHereticPeopleMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticPeopleMappedMock.ts';

export const PersonSearchMappedMock: PersonSummary[] = [
  {
    id: 4705,
    key: 'person-4705',
    slug: 'hugh-grant',
    imdb: 'nm0000424',
    name: 'Hugh Grant',
    biography: 'An English actor.',
    knownFor: 'acting',
    headshot: assertDefined(MovieHereticPeopleMappedMock.cast.at(0)).headshot,
    height: 180,
    birthday: new Date(1960, 8, 9),
    socialMedia: undefined,
    deathDate: null,
  },
];
