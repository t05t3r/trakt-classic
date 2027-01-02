import type { ResolvedPathname } from '$app/types';
import type { UserProfile } from '#lib/requests/models/UserProfile.ts';

export type ListOwnerProps = {
  user: Pick<UserProfile, 'username' | 'name' | 'avatar' | 'isVip'>;
  // Links the owner's avatar; without it the avatar renders plain.
  avatarHref?: ResolvedPathname;
};
