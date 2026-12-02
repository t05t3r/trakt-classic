import type { UserNavKey } from '$lib/features/navigation/userNavItems.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

// The signed-in user's own cover under a selected tab, or an owner's tab-less cover.
export type UserCoverChoice =
  | Readonly<{ selected: UserNavKey; hasFade?: boolean }>
  | Readonly<{ owner: UserProfile; subtitle?: string }>;
