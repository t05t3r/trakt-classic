import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToEpisodeEntry } from '$lib/requests/_internal/mapToEpisodeEntry.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import {
  type CalendarEntry,
  CalendarEntrySchema,
} from '$lib/requests/models/CalendarEntry.ts';
import type {
  CalendarTab,
  CalendarView,
} from '$lib/requests/models/CalendarTab.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { parseDateOnly } from '$lib/utils/date/parseDateOnly.ts';
import { parseDateTime } from '$lib/utils/date/parseDateTime.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { HotReleaseResponse } from '@trakt/api';

type CalendarParams =
  & CalendarView
  & { startDate: string; days: number; group: boolean }
  & ApiParams;

type Calendars = ReturnType<typeof api>['calendars'];

// Only the media and shows routes take a group.
const CALENDAR_ROUTES = {
  'shows-movies': { method: 'media', groups: true },
  'shows': { method: 'shows', groups: true },
  'premieres': { method: 'seasonPremieres', groups: false },
  'new-shows': { method: 'newShows', groups: false },
  'finales': { method: 'finales', groups: false },
  'movies': { method: 'movies', groups: false },
  'streaming': { method: 'streaming', groups: false },
  'dvd': { method: 'dvdReleases', groups: false },
} as const satisfies Record<
  CalendarTab,
  { method: keyof Calendars; groups: boolean }
>;

function sendsGroup({ tab, group }: Pick<CalendarParams, 'tab' | 'group'>) {
  return group && CALENDAR_ROUTES[tab].groups;
}

function mapToCalendarMovie(row: HotReleaseResponse): CalendarEntry | null {
  if (row.movie == null) return null;

  const releasedOn = row.released;
  if (!releasedOn || !parseDateOnly(releasedOn)) return null;

  return {
    kind: 'movie',
    movie: mapToMovieEntry(row.movie),
    releasedOn,
  };
}

function mapToCalendarEpisode(row: HotReleaseResponse): CalendarEntry | null {
  const { episode, show } = row;
  if (episode == null || show == null) return null;

  const airsAt = parseDateTime(row.first_aired ?? episode.first_aired);
  if (!airsAt) return null;

  return {
    kind: 'episode',
    show: mapToShowEntry(show),
    episode: mapToEpisodeEntry(episode),
    ...(episode.episodes
      ? { episodes: episode.episodes.map(mapToEpisodeEntry) }
      : {}),
    airsAt,
  };
}

function mapToCalendarEntries(row: HotReleaseResponse): CalendarEntry[] {
  const entry = row.movie != null
    ? mapToCalendarMovie(row)
    : mapToCalendarEpisode(row);

  return entry ? [entry] : [];
}

// Annotated, since defineQuery otherwise infers the response of one route only.
const calendarRequest = (
  { fetch, target, tab, startDate, days, group }: CalendarParams,
): ReturnType<Calendars['media']> => {
  const { method } = CALENDAR_ROUTES[tab];

  return api({ fetch })
    .calendars[method]({
      query: {
        extended: 'full,images',
        ...(sendsGroup({ tab, group }) ? { group: 'day' } : {}),
      },
      params: {
        target,
        start_date: startDate,
        days,
      },
    });
};

export const calendarQuery = defineQuery({
  key: 'calendar',
  invalidations: [
    InvalidateAction.Watchlisted('show'),
    InvalidateAction.Watchlisted('movie'),
    InvalidateAction.Watchlisted('season'),
    InvalidateAction.Watchlisted('episode'),
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.Drop('show'),
    InvalidateAction.Restore,
  ],
  dependencies: (params: CalendarParams) => [
    params.target,
    params.tab,
    params.startDate,
    params.days,
    sendsGroup(params),
  ],
  request: calendarRequest,
  mapper: (response) => response.body.flatMap(mapToCalendarEntries),
  schema: CalendarEntrySchema.array(),
  ttl: time.minutes(30),
});
