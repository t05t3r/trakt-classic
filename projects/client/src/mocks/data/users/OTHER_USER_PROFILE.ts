import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';

// Another user than the signed-in one, so a cover's name and avatar tell them apart.
export const OTHER_USER_PROFILE: UserProfile = {
  ...UserProfileHarryMappedMock,
  id: 41153,
  key: 'user-41153',
  username: 'kim_kitsuragi',
  slug: 'kim_kitsuragi',
  name: { full: 'Kim Kitsuragi', first: 'Kim', last: 'Kitsuragi' },
  avatar: { url: '/img/users/41153/avatar.webp?v=1754435517' },
};
