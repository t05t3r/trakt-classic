import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { CalendarShowsResponseMock } from '$mocks/data/calendars/response/CalendarShowsResponseMock.ts';

// Silo's premiere, airing Friday 5 May 2023 at 01:00 UTC.
export const SILO_ROW = assertDefined(CalendarShowsResponseMock.at(0));
