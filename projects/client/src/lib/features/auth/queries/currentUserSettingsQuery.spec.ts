import { EarlyRatingsUserSettingsResponseMock } from '$mocks/data/users/response/EarlyRatingsUserSettingsResponseMock.ts';
import { HideCommentSpoilersUserSettingsResponseMock } from '$mocks/data/users/response/HideCommentSpoilersUserSettingsResponseMock.ts';
import { serveUserSettings } from '$test/beds/auth/serveUserSettings.ts';
import { describe, expect, it } from 'vitest';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { currentUserSettingsQuery } from './currentUserSettingsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('currentUserSettingsQuery', () => {
  it('should query for user profile', async () => {
    const result = await readFetchedData(currentUserSettingsQuery());

    expect(result).to.deep.equal(ExtendedUserSettingsMappedMock);
  });

  it('should map the early ratings setting', async () => {
    serveUserSettings(EarlyRatingsUserSettingsResponseMock);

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
    serveUserSettings(HideCommentSpoilersUserSettingsResponseMock);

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
