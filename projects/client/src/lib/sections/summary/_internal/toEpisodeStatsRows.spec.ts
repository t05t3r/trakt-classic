import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { NO_HEADSHOT } from '$mocks/data/people/NO_HEADSHOT.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { EpisodeSiloPeopleMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeStatsRows } from './toEpisodeStatsRows.ts';

const SILO_PILOT = {
  episode: EpisodeSiloMappedMock,
  show: ShowSiloMappedMock,
  crew: EpisodeSiloPeopleMappedMock.crew,
};

function rowOf(key: string, input = SILO_PILOT) {
  return toEpisodeStatsRows(input).find((row) => row.key === key);
}

describe('toEpisodeStatsRows', () => {
  it("should list the rows in Classic's order", () => {
    expect(toEpisodeStatsRows(SILO_PILOT).map((row) => row.label)).toEqual([
      'Aired',
      'Runtime',
      'Director',
      'Writers',
      'Country',
      'Languages',
      'Studios',
      'Genres',
    ]);
  });

  it("should read the first airing with its time, on the show's network", () => {
    expect(rowOf('aired')?.values).toEqual([
      { key: 'aired', text: '5 May 2023 01:00 on Apple TV+' },
    ]);
  });

  it('should read the first airing alone when the show has no network', () => {
    const show = { ...ShowSiloMappedMock, network: null };

    expect(rowOf('aired', { ...SILO_PILOT, show })?.values).toEqual([
      { key: 'aired', text: '5 May 2023 01:00' },
    ]);
  });

  it("should hand the episode's runtime on in minutes", () => {
    const episode = { ...EpisodeSiloMappedMock, runtime: 54 };

    expect(rowOf('runtime', { ...SILO_PILOT, episode })?.values).toEqual([
      { key: 'runtime', minutes: 54 },
    ]);
  });

  it("should hand on the show's runtime when the episode has none", () => {
    const episode = { ...EpisodeSiloMappedMock, runtime: NaN };
    const show = { ...ShowSiloMappedMock, runtime: 51 };

    expect(rowOf('runtime', { ...SILO_PILOT, episode, show })?.values)
      .toEqual([{ key: 'runtime', minutes: 51 }]);
  });

  it('should give no runtime when neither the episode nor its show has one', () => {
    const episode = { ...EpisodeSiloMappedMock, runtime: NaN };
    const show = { ...ShowSiloMappedMock, runtime: NaN };

    expect(rowOf('runtime', { ...SILO_PILOT, episode, show })?.values)
      .toEqual([]);
  });

  it('should list only the crew with the Director job as directors', () => {
    const crew = EpisodeSiloPeopleMappedMock.crew.map((department) => ({
      ...department,
      members: [
        ...department.members,
        {
          key: 'jane-doe',
          name: 'Jane Doe',
          headshot: NO_HEADSHOT,
          jobs: ['First Assistant Director'],
        },
      ],
    }));

    expect(rowOf('director', { ...SILO_PILOT, crew })?.values).toEqual([
      {
        key: 'morten-tyldum',
        text: 'Morten Tyldum',
        href: '/people/morten-tyldum?show=180770&department=directing',
      },
    ]);
  });

  it("should list the episode's writers", () => {
    expect(rowOf('writers')?.values).toEqual([
      {
        key: 'graham-yost',
        text: 'Graham Yost',
        href: '/people/graham-yost?show=180770&department=writing',
      },
    ]);
  });

  it('should give each row no values when its input is empty', () => {
    const episode = {
      ...EpisodeSiloMappedMock,
      airDate: MAX_DATE,
      runtime: 0,
    };
    const show = {
      ...ShowSiloMappedMock,
      country: undefined,
      languages: [],
      genres: [],
    };

    expect(
      toEpisodeStatsRows({ episode, show, crew: [] }).flatMap((row) =>
        row.values
      ),
    ).toEqual([]);
  });
});
