import { weekRange } from '$lib/features/calendar/weekRange.ts';
import type { CalendarTab } from '$lib/requests/models/CalendarTab.ts';
import { describe, expect, it } from 'vitest';
import { toCountLine } from './toCountLine.ts';

const RANGE = weekRange({ start: '2026-07-07', today: new Date(2026, 6, 7) });

function countLine(tab: CalendarTab, figure: number): string {
  return toCountLine({ figure, view: { target: 'my', tab }, range: RANGE });
}

describe('util: toCountLine', () => {
  it.each(
    [
      ['shows-movies', '<b>4</b> items airing'],
      ['shows', '<b>4</b> episodes airing'],
      ['premieres', '<b>4</b> episodes premiering'],
      ['new-shows', '<b>4</b> new shows premiering'],
      ['finales', '<b>4</b> finales airing'],
      ['movies', '<b>4</b> movies premiering'],
      ['streaming', '<b>4</b> movies started streaming'],
      ['dvd', '<b>4</b> movies releasing on DVD & Blu-ray'],
    ] as const,
  )('should count %s as "%s" over the week', (tab, count) => {
    expect(countLine(tab, 4))
      .toBe(`${count} between 7 July 2026 and 14 July 2026.`);
  });

  it.each(
    [
      ['shows-movies', '<b>1</b> item airing'],
      ['shows', '<b>1</b> episode airing'],
      ['premieres', '<b>1</b> episode premiering'],
      ['new-shows', '<b>1</b> new show premiering'],
      ['finales', '<b>1</b> finale airing'],
      ['movies', '<b>1</b> movie premiering'],
      ['streaming', '<b>1</b> movie started streaming'],
      ['dvd', '<b>1</b> movie releasing on DVD & Blu-ray'],
    ] as const,
  )('should count %s in the singular at 1 as "%s"', (tab, count) => {
    expect(countLine(tab, 1))
      .toBe(`${count} between 7 July 2026 and 14 July 2026.`);
  });

  it('should count none in the plural', () => {
    expect(countLine('shows', 0)).toBe(
      '<b>0</b> episodes airing between 7 July 2026 and 14 July 2026.',
    );
  });

  it('should group the figure by thousands', () => {
    expect(countLine('shows', 1234)).toBe(
      '<b>1,234</b> episodes airing between 7 July 2026 and 14 July 2026.',
    );
  });

  it("should word an All tab's line as its My tab's", () => {
    expect(
      toCountLine({
        figure: 4,
        view: { target: 'all', tab: 'premieres' },
        range: RANGE,
      }),
    ).toBe(
      '<b>4</b> episodes premiering between 7 July 2026 and 14 July 2026.',
    );
  });
});
