import {
  type CalendarTab,
  CalendarTabSchema,
} from '$lib/requests/models/CalendarTab.ts';

// A type guard, so the route's tab param is typed as a CalendarTab.
export function match(param: string): param is CalendarTab {
  return CalendarTabSchema.safeParse(param).success;
}
