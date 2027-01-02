import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import type { ShowEntry } from '#lib/requests/models/ShowEntry.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { MattDamonMovieCreditsMappedMock } from '#mocks/data/people/mapped/MattDamonMovieCreditsMappedMock.ts';

type CreditOfParams =
  & Partial<Pick<PersonCredit, 'characters' | 'jobs' | 'episodeCount'>>
  & Partial<
    Pick<
      ShowEntry,
      | 'id'
      | 'type'
      | 'title'
      | 'year'
      | 'airDate'
      | 'effectiveReleaseDate'
      | 'runtime'
      | 'rating'
      | 'votes'
      | 'episode'
    >
  >;

const THE_ODYSSEY = assertDefined(
  MattDamonMovieCreditsMappedMock.cast.at(0),
  'Expected Matt Damon to have a cast credit',
).media;

// A credit on The Odyssey, but for the fields given.
export function creditOf(
  { characters = [], jobs = [], episodeCount, ...fields }: CreditOfParams,
): PersonCredit {
  const media = { ...THE_ODYSSEY, ...fields };
  const key = `${media.type}-${media.id}`;

  return {
    key,
    media: { ...media, key },
    characters,
    jobs,
    ...(episodeCount === undefined ? {} : { episodeCount }),
  };
}
