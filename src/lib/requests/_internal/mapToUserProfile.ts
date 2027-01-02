import type { UserProfile } from '#lib/requests/models/UserProfile.ts';
import { PLACEHOLDERS } from '#lib/features/image/placeholders.ts';
import { toImageUrl } from '#lib/features/image/toImageUrl.ts';
import { toUserName } from '#lib/utils/formatting/string/toUserName.ts';
import { z } from 'zod';

// The fields a profile maps from.
export const ProfileFieldsSchema = z.object({
  username: z.string(),
  private: z.boolean(),
  deleted: z.boolean(),
  name: z.string().nullish(),
  vip: z.boolean().nullish(),
  vip_ep: z.boolean().nullish(),
  director: z.boolean().nullish(),
  ids: z.object({ trakt: z.number(), slug: z.string().nullish() }),
  joined_at: z.string().nullish(),
  location: z.string().nullish(),
  about: z.string().nullish(),
  images: z.object({ avatar: z.object({ full: z.string() }) }).nullish(),
});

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
