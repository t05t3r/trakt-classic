import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { describe, expect, it } from 'vitest';
import { weekRange } from './weekRange.ts';

const TODAY = new Date('2026-07-07T15:00:00.000Z');

describe('weekRange', () => {
  it("should start the week on today's local date when no start is given", () => {
    const range = weekRange({ start: undefined, today: TODAY });

    expect(range.start).toEqual(new Date(2026, 6, 7));
  });

  it('should start the week on the given start', () => {
    const range = weekRange({ start: '2026-07-14', today: TODAY });

    expect(range.start).toEqual(new Date(2026, 6, 14));
  });

  it('should end the week exclusively, on the day after its seventh', () => {
    const range = weekRange({ start: '2026-07-14', today: TODAY });

    expect(range.end).toEqual(new Date(2026, 6, 21));
  });

  it('should request the week with a day of margin on each side', () => {
    const range = weekRange({ start: '2026-07-14', today: TODAY });

    expect(range.request).toEqual({ startDate: '2026-07-13', days: 9 });
  });

  it('should link the weeks seven days before and after', () => {
    const range = weekRange({ start: '2026-07-21', today: TODAY });

    expect(range).toMatchObject({
      segment: '2026-07-21',
      prev: '2026-07-14',
      next: '2026-07-28',
    });
  });

  describe("on today's week", () => {
    it.each([undefined, '2026-07-07'])(
      'should give the bare form for the start %j',
      (start) => {
        const range = weekRange({ start, today: TODAY });

        expect(range).toMatchObject({
          segment: undefined,
          prev: '2026-06-30',
          next: '2026-07-14',
        });
      },
    );

    it('should give the bare form for the next week of the week before', () => {
      const range = weekRange({ start: '2026-06-30', today: TODAY });

      expect(range.next).toBeUndefined();
    });

    it('should give the bare form for the previous week of the week after', () => {
      const range = weekRange({ start: '2026-07-14', today: TODAY });

      expect(range.prev).toBeUndefined();
    });
  });

  describe('east of UTC', () => {
    it("should start on today's local date, a day past UTC's", () => {
      setTimeZone('Asia/Tokyo');

      const range = weekRange({
        start: undefined,
        today: new Date('2026-07-06T20:00:00.000Z'),
      });

      expect(range.start).toEqual(new Date(2026, 6, 7));
      expect(range.request).toEqual({ startDate: '2026-07-06', days: 9 });
    });

    it('should start on the given start at local midnight', () => {
      setTimeZone('Asia/Tokyo');

      const range = weekRange({ start: '2026-07-14', today: TODAY });

      expect(range.start).toEqual(new Date(2026, 6, 14));
      expect(range.request).toEqual({ startDate: '2026-07-13', days: 9 });
    });
  });

  describe('west of UTC', () => {
    it("should start on today's local date, a day before UTC's", () => {
      setTimeZone('America/New_York');

      const range = weekRange({
        start: undefined,
        today: new Date('2026-07-07T02:00:00.000Z'),
      });

      expect(range.start).toEqual(new Date(2026, 6, 6));
      expect(range.request).toEqual({ startDate: '2026-07-05', days: 9 });
    });

    it('should keep the weeks on local dates across a clock change', () => {
      setTimeZone('America/New_York');

      const range = weekRange({ start: '2026-03-05', today: TODAY });

      expect(range).toMatchObject({
        start: new Date(2026, 2, 5),
        end: new Date(2026, 2, 12),
        prev: '2026-02-26',
        next: '2026-03-12',
      });
    });
  });
});
