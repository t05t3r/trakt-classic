import { EarlyRatingsUserSettingsResponseMock } from '$mocks/data/users/response/EarlyRatingsUserSettingsResponseMock.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';

// Answers the user's settings with early ratings shown.
export function serveEarlyRatings(): void {
  server.use(
    http.get(
      USER_SETTINGS_URL,
      () => HttpResponse.json(EarlyRatingsUserSettingsResponseMock),
    ),
  );
}
