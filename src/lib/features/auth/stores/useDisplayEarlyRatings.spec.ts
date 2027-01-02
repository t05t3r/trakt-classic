import { EarlyRatingsUserSettingsResponseMock } from '#mocks/data/users/response/EarlyRatingsUserSettingsResponseMock.ts';
import { readWithSettings } from '#test/beds/auth/readWithSettings.ts';
import { serveUserSettings } from '#test/beds/auth/serveUserSettings.ts';
import { USER_SETTINGS_URL } from '#mocks/data/users/USER_SETTINGS_URL.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useDisplayEarlyRatings } from './useDisplayEarlyRatings.ts';

describe('store: useDisplayEarlyRatings', () => {
  it('should read true for a user who displays early ratings', async () => {
    serveUserSettings(EarlyRatingsUserSettingsResponseMock);

    expect(await readWithSettings(useDisplayEarlyRatings)).toBe(true);
  });

  it('should read false for a user who does not display early ratings', async () => {
    expect(await readWithSettings(useDisplayEarlyRatings)).toBe(false);
  });

  it('should read false while the user loads', async () => {
    const settings = holdRequest({
      method: 'get',
      url: USER_SETTINGS_URL,
    });
    const displayEarlyRatings = await renderStore(useDisplayEarlyRatings);

    await settings.requested;

    expect(await firstValueFrom(displayEarlyRatings)).toBe(false);
  });
});
