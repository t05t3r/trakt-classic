import { CalendarTabSchema } from '#lib/requests/models/CalendarTab.ts';
import { DiscoverPeriodSchema } from '#lib/requests/models/DiscoverPeriod.ts';
import { SearchTypeSegmentSchema } from '#lib/requests/models/SearchType.ts';
import { TitleListsSegmentSchema } from '#lib/requests/models/TitleListsType.ts';
import { parseDateOnly } from '#lib/utils/date/parseDateOnly.ts';
import { isSummarySlug } from '#lib/utils/url/isSummarySlug.ts';
import { isTraktSlug } from '#lib/utils/url/isTraktSlug.ts';
import { defineParams } from '@sveltejs/kit/params';

// Trakt's API answers a list under each of these words, never a person.
const LIST_SEGMENTS: ReadonlySet<string> = new Set(['this_month', 'updates']);

const matching = (accepts: (param: string) => boolean) => (param: string) =>
  accepts(param) ? param : undefined;

export const params = defineParams({
  calendarTab: CalendarTabSchema,
  date: matching((param) => parseDateOnly(param) !== undefined),
  discoverPeriod: DiscoverPeriodSchema,
  integer: matching((param) => /^(0|[1-9]\d*)$/.test(param)),
  listSlug: matching(isTraktSlug),
  mediaListsType: TitleListsSegmentSchema,
  personSlug: matching((param) =>
    isTraktSlug(param) && !LIST_SEGMENTS.has(param)
  ),
  searchType: SearchTypeSegmentSchema,
  summarySlug: matching(isSummarySlug),
});
