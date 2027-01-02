import type { CrewMember } from '#lib/requests/models/MediaCrew.ts';
import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { NO_HEADSHOT } from '#mocks/data/people/NO_HEADSHOT.ts';
import { describe, expect, it } from 'vitest';
import { toWriterValues } from './toWriterValues.ts';

const writersOf = (...writers: ReadonlyArray<Omit<CrewMember, 'headshot'>>) =>
  toWriterValues({
    crew: [
      {
        name: 'writing',
        members: writers.map((writer) => ({ ...writer, headshot: NO_HEADSHOT })),
      },
    ],
    origin: HERETIC,
  });

describe('toWriterValues', () => {
  it('should link each writer to their page', () => {
    expect(writersOf({ key: 'graham-yost', name: 'Graham Yost', jobs: ['Writer'] })).toEqual([
      {
        key: 'graham-yost',
        text: 'Graham Yost',
        href: '/people/graham-yost?movie=916302&department=writing',
      },
    ]);
  });

  it("should add a writer's jobs other than Writer, lowercased and joined", () => {
    expect(
      writersOf({
        key: 'ehren-kruger',
        name: 'Ehren Kruger',
        jobs: ['Screenplay', 'Writer', 'Story'],
      }),
    ).toEqual([
      {
        key: 'ehren-kruger',
        text: 'Ehren Kruger',
        href: '/people/ehren-kruger?movie=916302&department=writing',
        alt: '(screenplay, story)',
      },
    ]);
  });

  it('should add a lone job other than Writer', () => {
    expect(
      writersOf({
        key: 'ehren-kruger',
        name: 'Ehren Kruger',
        jobs: ['Screenplay'],
      }),
    ).toEqual([
      {
        key: 'ehren-kruger',
        text: 'Ehren Kruger',
        href: '/people/ehren-kruger?movie=916302&department=writing',
        alt: '(screenplay)',
      },
    ]);
  });

  it('should read nothing without writers', () => {
    expect(writersOf()).toEqual([]);
  });

  it('should read nothing without a Writing Department', () => {
    expect(toWriterValues({ crew: [], origin: HERETIC })).toEqual([]);
  });
});
