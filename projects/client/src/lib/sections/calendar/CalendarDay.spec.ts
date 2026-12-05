import type { CalendarWeekDay } from '$lib/features/calendar/models/CalendarWeekDay.ts';
import { toCalendarCard } from '$lib/features/calendar/toCalendarCard.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { MONDAY } from '$mocks/data/calendars/MONDAY.ts';
import { SILO_CALENDAR_EPISODE } from '$test/beds/calendar/SILO_CALENDAR_EPISODE.ts';
import { calendarCards } from '$test/beds/calendar/calendarCards.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import CalendarDay from './CalendarDay.svelte';

const MOVIE = movieOn(3, '2026-07-06');

function dayItem(item: CalendarEntry, isFaded = false) {
  return { item, card: toCalendarCard(item), isFaded };
}

function weekDay(
  items: CalendarWeekDay['items'],
  isToday = false,
): CalendarWeekDay {
  return { key: '2026-07-06', date: MONDAY, isToday, items };
}

function renderDay(day: CalendarWeekDay, isPending?: boolean) {
  const { container, rerender } = renderComponent(CalendarDay, {
    props: { day, isPending },
  });

  return { container, rerender };
}

describe('section: CalendarDay', () => {
  describe('with entries', () => {
    const ITEMS = [dayItem(SILO_CALENDAR_EPISODE), dayItem(MOVIE, true)];

    it("should head the day with its date, then lay out the day's cards", () => {
      const { container } = renderDay(weekDay(ITEMS));
      const heading = screen.getByRole('heading', { level: 2 });

      expect(heading).toHaveTextContent(/^6 July Monday$/);
      expect(follows(heading, screen.getByRole('list'))).toBe(true);
      expect(heading).not.toContainElement(screen.getByRole('list'));
      expect(calendarCards(container)).toEqual([
        { name: '1x01 Freedom Day', isFaded: false },
        { name: 'Heretic', isFaded: true },
      ]);
    });

    // The gutterless ruled cells are CSS keyed on the grid's frame variant.
    it('should lay the cards out in the frame grid', () => {
      renderDay(weekDay(ITEMS));

      expect(screen.getByRole('list'))
        .toHaveAttribute('data-variant', 'frame');
    });

    it("should keep each entry's card when the day's entries reorder", async () => {
      const { container, rerender } = renderDay(weekDay(ITEMS));
      const first = posterGridCells(container).at(0);

      await rerender({ day: weekDay(ITEMS.toReversed()) });

      expect(posterGridCells(container).at(-1)).toBe(first);
    });

    it('should show no empty box', () => {
      renderDay(weekDay(ITEMS));

      expect(screen.queryByText('Nothing on this day.')).toBeNull();
    });
  });

  it("should mark today's date as the current one", () => {
    renderDay(weekDay([], true));

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveAttribute('aria-current', 'date');
  });

  describe('with no entries', () => {
    it('should head the day with its date, then say nothing is on', () => {
      renderDay(weekDay([]));
      const heading = screen.getByRole('heading', { level: 2 });
      const empty = screen.getByText('Nothing on this day.');

      expect(heading).toHaveTextContent(/^6 July Monday$/);
      expect(follows(heading, empty)).toBe(true);
      expect(heading).not.toContainElement(empty);
    });

    it('should lay out no grid', () => {
      renderDay(weekDay([]));

      expect(screen.queryByRole('list')).toBeNull();
    });
  });

  it('should head the day with its date and show no empty box while pending', () => {
    renderDay(weekDay([dayItem(SILO_CALENDAR_EPISODE)]), true);

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent(/^6 July Monday$/);
    expect(screen.queryByText('Nothing on this day.')).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });
});
