import { creditOf } from '$test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { toRole } from './toRole.ts';

const roleOfJobs = (...jobs: ReadonlyArray<string>) =>
  toRole([creditOf({ jobs: [...jobs] })]);

describe('toRole', () => {
  it('should join the characters of a credit', () => {
    expect(toRole([creditOf({ characters: ['Odysseus', 'Beggar'] })]))
      .toBe('Odysseus, Beggar');
  });

  it('should join the characters of every credit first, then the jobs in the order given', () => {
    expect(toRole([
      creditOf({ jobs: ['Director'] }),
      creditOf({ jobs: ['Writer', 'Producer'] }),
      creditOf({ characters: ['Raymond'] }),
    ])).toBe('Raymond, Director, Writer, Producer');
  });

  it('should name a text two credits share once', () => {
    expect(toRole([
      creditOf({ jobs: ['Creator', 'Producer'] }),
      creditOf({ jobs: ['Producer'] }),
    ])).toBe('Creator, Producer');
  });

  it.each(['In Memory Of', 'Thanks', 'Other'])(
    'should read %s alone as no role',
    (job) => {
      expect(roleOfJobs(job)).toBeUndefined();
    },
  );

  it('should drop In Memory Of and Thanks beside a role', () => {
    expect(roleOfJobs('In Memory Of', 'Producer', 'Thanks')).toBe('Producer');
  });

  it('should keep Other beside a role', () => {
    expect(roleOfJobs('Producer', 'Other')).toBe('Producer, Other');
  });

  it('should read Other in one credit and In Memory Of in the next as no role', () => {
    expect(toRole([
      creditOf({ jobs: ['Other'] }),
      creditOf({ jobs: ['In Memory Of'] }),
    ])).toBeUndefined();
  });

  it('should give no role for a credit with no text, or for no credit', () => {
    expect(toRole([creditOf({})])).toBeUndefined();
    expect(toRole([])).toBeUndefined();
  });
});
