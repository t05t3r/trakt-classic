import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import type { SettingsResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';

export function serveUserSettings(settings: SettingsResponse): void {
  server.use(http.get(USER_SETTINGS_URL, () => HttpResponse.json(settings)));
}
