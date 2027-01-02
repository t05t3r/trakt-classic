import type { ReadonlyURL } from '$app/state';
import * as m from '#lib/features/i18n/messages.ts';
import {
  AllCalendarTabSchema,
  type CalendarTab,
  CalendarTabSchema,
  type CalendarTarget,
  type CalendarView,
} from '#lib/requests/models/CalendarTab.ts';
import type {
  SidenavNavItem,
  SidenavNavProps,
} from '#lib/sections/sidenav/SidenavNavProps.ts';
import { toHrefKeepingSearch } from '#lib/utils/url/toHrefKeepingSearch.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

type CalendarNavParams = {
  view: CalendarView;
  segment: string | undefined;
  // The page the links stand on.
  url: ReadonlyURL;
};

type CalendarNavGroup = SidenavNavProps & { target: CalendarTarget };

const TAB_LABELS: Readonly<Record<CalendarTab, () => string>> = {
  'shows-movies': m.text_calendar_tab_shows_movies,
  'shows': m.text_calendar_tab_shows,
  'premieres': m.text_calendar_tab_premieres,
  'new-shows': m.text_calendar_tab_new_shows,
  'finales': m.text_calendar_tab_finales,
  'movies': m.text_calendar_tab_movies,
  'streaming': m.text_calendar_tab_streaming,
  'dvd': m.text_calendar_tab_dvd,
};

export function calendarNavGroups(
  { view, segment, url }: CalendarNavParams,
): ReadonlyArray<CalendarNavGroup> {
  const toItem = (link: CalendarView): SidenavNavItem => ({
    label: TAB_LABELS[link.tab](),
    href: toHrefKeepingSearch({
      url,
      path: UrlBuilder.calendar({ ...link, start: segment }),
    }),
    selected: link.target === view.target && link.tab === view.tab,
  });

  return [
    {
      target: 'my',
      label: m.text_calendar_group_my(),
      items: CalendarTabSchema.options.map((tab) =>
        toItem({ target: 'my', tab })
      ),
    },
    {
      target: 'all',
      label: m.text_calendar_group_all(),
      items: AllCalendarTabSchema.options.map((tab) =>
        toItem({ target: 'all', tab })
      ),
    },
  ];
}
