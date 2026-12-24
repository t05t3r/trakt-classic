import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import { toImageUrl } from '$lib/features/image/toImageUrl.ts';
import { toUserName } from '$lib/utils/formatting/string/toUserName.ts';
import { profileResponseSchema } from '@trakt/api';
import { z } from 'zod';

// The fields a profile maps from, its date loose, since `new Date` reads any.
export const ProfileFieldsSchema = profileResponseSchema.pick({
  username: true,
  private: true,
  deleted: true,
  name: true,
  vip: true,
  vip_ep: true,
  director: true,
  ids: true,
  location: true,
  about: true,
  images: true,
}).extend({ joined_at: z.string().nullish() });

export type ProfileFields = z.infer<typeof ProfileFieldsSchema>;

export function mapToUserProfile(user: ProfileFields): UserProfile {
  return {
    id: user.ids.trakt,
    key: `user-${user.ids.trakt}`,
    username: user.username,
    name: toUserName(user.name),
    private: user.private,
    isVip: Boolean(user.vip || user.vip_ep),
    isDirector: Boolean(user.director),
    isDeleted: user.deleted,
    slug: user.ids.slug,
    avatar: {
      url: toImageUrl({
        url: user.images?.avatar.full,
        placeholder: PLACEHOLDERS.avatar,
      }),
    },
    location: user.location,
    about: user.about,
    joinedAt: user.joined_at ? new Date(user.joined_at) : null,
  };
}
