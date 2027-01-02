import { ExtendedUserSettingsResponseMock } from '#mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';

// The mocked viewer's own id, which a comment of theirs has as its author's.
export const VIEWER_ID = assertDefined(
  ExtendedUserSettingsResponseMock.user.ids.trakt,
  'The mocked viewer has no id.',
);
