import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
import avatar from '#lib/assets/placeholders/avatar.svg';
import fanart from '#lib/assets/placeholders/fanart.svg';
import poster from '#lib/assets/placeholders/poster.svg';

export const PLACEHOLDERS: Readonly<Record<'poster' | 'fanart' | 'avatar', ImageUrl>> = {
  avatar,
  fanart,
  poster,
};
