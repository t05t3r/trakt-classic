import { MONDAY } from '$mocks/data/calendars/MONDAY.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DateSeparator from './DateSeparator.svelte';

describe('component: DateSeparator', () => {
  it('should be a level 2 heading reading the date, month and weekday', () => {
    render(DateSeparator, { props: { date: MONDAY } });

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent(/^6 July Monday$/);
  });

  // Today's link colour is CSS keyed on this attribute.
  it('should mark today as the current date', () => {
    render(DateSeparator, { props: { date: MONDAY, isToday: true } });

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveAttribute('aria-current', 'date');
  });

  it('should mark no other day as current', () => {
    render(DateSeparator, { props: { date: MONDAY, isToday: false } });

    expect(screen.getByRole('heading', { level: 2 }))
      .not.toHaveAttribute('aria-current');
  });
});
