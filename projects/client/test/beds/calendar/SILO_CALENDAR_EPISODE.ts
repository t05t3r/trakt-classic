import { episodeAt } from '$test/beds/calendar/episodeAt.ts';

// Silo's premiere as calendar entry 1, airing Monday 6 July 2026 at noon UTC.
export const SILO_CALENDAR_EPISODE = episodeAt({
  id: 1,
  airsAt: '2026-07-06T12:00:00.000Z',
});
