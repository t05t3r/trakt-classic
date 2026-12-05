import { z } from 'zod';

export const CalendarTabSchema = z.enum([
  'shows-movies',
  'shows',
  'premieres',
  'new-shows',
  'finales',
  'movies',
  'streaming',
  'dvd',
]);

export type CalendarTab = z.infer<typeof CalendarTabSchema>;

// Classic's All group has no Shows & Movies.
export const AllCalendarTabSchema = CalendarTabSchema.exclude(['shows-movies']);

export type CalendarView =
  | { target: 'my'; tab: CalendarTab }
  | { target: 'all'; tab: z.infer<typeof AllCalendarTabSchema> };

export type CalendarTarget = CalendarView['target'];
