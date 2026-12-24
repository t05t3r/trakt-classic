import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';

// A personal list the signed-in user owns.
export const OWN_MEDIA_LIST: MediaListSummary = {
  ...PERSONAL_MEDIA_LIST,
  user: {
    ...PERSONAL_MEDIA_LIST.user,
    slug: ExtendedUserSettingsMappedMock.slug,
  },
};
