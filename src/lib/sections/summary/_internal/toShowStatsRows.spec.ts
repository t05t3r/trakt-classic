import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { NO_HEADSHOT } from '#mocks/data/people/NO_HEADSHOT.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloPeopleMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { ShowSiloStudiosMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloStudiosMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toShowStatsRows } from './toShowStatsRows.ts';

const SILO = {
  show: ShowSiloMappedMock,
  crew: ShowSiloPeopleMappedMock.crew,
  studios: ShowSiloStudiosMappedMock,
};

function rowOf(key: string, input = SILO) {
  return toShowStatsRows(input).find((row) => row.key === key);
}

describe('toShowStatsRows', () => {
  it("should list the rows in Classic's order", () => {
    expect(toShowStatsRows(SILO).map((row) => row.label)).toEqual([
      'Airs',
      'Premiered',
      'Runtime',
      'Total Runtime',
      'Creator',
      'Country',
      'Languages',
      'Studios',
      'Genres',
    ]);
  });

  it('should read the premiere as a full day', () => {
    expect(rowOf('premiered')?.values).toEqual([{ key: 'premiered', text: '5 May 2023' }]);
  });

  it('should hand the runtime on in minutes', () => {
    expect(rowOf('runtime')?.values).toEqual([{ key: 'runtime', minutes: 60 }]);
  });

  it("should hand the total runtime on with the show's episode count", () => {
    const show = {
      ...ShowSiloMappedMock,
      totalRuntime: 2047,
      episode: { count: 40 },
    };

    expect(rowOf('total-runtime', { ...SILO, show })?.values).toEqual([
      { key: 'total-runtime', minutes: 2047, alt: '(40 episodes)' },
    ]);
  });

  it('should list only the crew with the Creator job as creators', () => {
    const crew = [
      {
        name: 'created by',
        members: [
          {
            key: 'graham-yost',
            name: 'Graham Yost',
            headshot: NO_HEADSHOT,
            jobs: ['Creator'],
          },
          {
            key: 'hugh-howey',
            name: 'Hugh Howey',
            headshot: NO_HEADSHOT,
            jobs: ['Novel'],
          },
        ],
      },
    ];

    expect(rowOf('creator', { ...SILO, crew })?.values).toEqual([
      {
        key: 'graham-yost',
        text: 'Graham Yost',
        href: '/people/graham-yost?show=180770&department=created-by',
      },
    ]);
  });

  it("should list the API's creator beside its created by as creators", () => {
    expect(rowOf('creator')?.values).toEqual([
      {
        key: 'graham-yost',
        text: 'Graham Yost',
        href: '/people/graham-yost?show=180770&department=created-by',
      },
      {
        key: 'hugh-howey',
        text: 'Hugh Howey',
        href: '/people/hugh-howey?show=180770&department=created-by',
      },
    ]);
  });

  it('should give each row no values when its input is empty', () => {
    const show = {
      ...ShowSiloMappedMock,
      airDate: MAX_DATE,
      airs: undefined,
      runtime: NaN,
      totalRuntime: NaN,
      country: undefined,
      languages: [],
      genres: [],
    };

    expect(toShowStatsRows({ show, crew: [], studios: [] }).flatMap((row) => row.values)).toEqual(
      [],
    );
  });
});
