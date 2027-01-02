import { ExtendedUserSettingsResponseMock } from '#mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';

export const PausedCommentingUserSettingsResponseMock = {
  ...ExtendedUserSettingsResponseMock,
  permissions: {
    ...ExtendedUserSettingsResponseMock.permissions,
    commenting: false,
  },
};
