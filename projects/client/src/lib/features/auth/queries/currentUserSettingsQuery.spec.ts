import { serveEarlyRatings } from '$test/beds/auth/serveEarlyRatings.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { HideCommentSpoilersUserSettingsResponseMock } from '$mocks/data/users/response/HideCommentSpoilersUserSettingsResponseMock.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import { currentUserSettingsQuery } from './currentUserSettingsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('currentUserSettingsQuery', () => {
  it('should query for user profile', async () => {
    const result = await readFetchedData(currentUserSettingsQuery());

    expect(result).to.deep.equal(ExtendedUserSettingsMappedMock);
  });

  it('should map the early ratings setting', async () => {
    serveEarlyRatings();

    const result = await readFetchedData(currentUserSettingsQuery());

    expect(result).to.deep.equal({
      ...ExtendedUserSettingsMappedMock,
      preferences: {
        ...ExtendedUserSettingsMappedMock.preferences,
        displayEarlyRatings: true,
      },
    });
  });

  it('should map the comments spoiler setting', async () => {
    server.use(
      http.get(
        USER_SETTINGS_URL,
        () => HttpResponse.json(HideCommentSpoilersUserSettingsResponseMock),
      ),
    );

    const result = await readFetchedData(currentUserSettingsQuery());

    expect(result).to.deep.equal({
      ...ExtendedUserSettingsMappedMock,
      preferences: {
        ...ExtendedUserSettingsMappedMock.preferences,
        hideCommentSpoilers: true,
      },
    });
  });
});
