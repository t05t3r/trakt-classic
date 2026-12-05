import type { CalendarPageProps } from '$lib/sections/calendar/CalendarPageProps.ts';
import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';

const MY_ROUTE = '/(app)/calendars/my/[tab=calendarTab]/[[start=date]]';

// Today and each entry's day are the viewer's own zone's, which the server never knows.
export const ssr = false;

export const load: LayoutLoad = (
  { params: { tab, start }, route },
): CalendarPageProps => {
  if (!tab) return { week: { target: 'my', tab: 'shows-movies', start } };
  if (route.id === MY_ROUTE) return { week: { target: 'my', tab, start } };
  if (tab === 'shows-movies') error(404);

  return { week: { target: 'all', tab, start } };
};
