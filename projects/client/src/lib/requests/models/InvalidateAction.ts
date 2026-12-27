import { toShowPath } from '$lib/requests/_internal/toShowPath.ts';
import { toTitlePath } from '$lib/requests/_internal/toTitlePath.ts';
import type { MediaType } from './MediaType.ts';
import type { TargetMediaType } from './TargetMediaType.ts';
import type { TitleAddress } from './TitleAddress.ts';

type UserType = 'avatar' | 'settings' | 'cover';
type ListType = 'edited' | 'deleted' | 'created' | 'like';
type RewatchingType = 'show';

const INVALIDATION_ID = 'invalidate' as const;

export type InvalidateActionOptions =
  | `${typeof INVALIDATION_ID}:auth`
  | `${typeof INVALIDATION_ID}:rated:${TargetMediaType}`
  | `${typeof INVALIDATION_ID}:mark_as_watched:${TargetMediaType}`
  | `${typeof INVALIDATION_ID}:watchlisted:${TargetMediaType}`
  | `${typeof INVALIDATION_ID}:dropped:${MediaType}`
  | `${typeof INVALIDATION_ID}:restored:show`
  | `${typeof INVALIDATION_ID}:hide_progress`
  | `${typeof INVALIDATION_ID}:listed`
  | `${typeof INVALIDATION_ID}:listed:${string}`
  | `${typeof INVALIDATION_ID}:favorited:${MediaType}`
  | `${typeof INVALIDATION_ID}:user:${UserType}`
  | `${typeof INVALIDATION_ID}:list:${ListType}`
  | `${typeof INVALIDATION_ID}:reacted`
  | `${typeof INVALIDATION_ID}:commented:${string}`
  | `${typeof INVALIDATION_ID}:commented_in:${string}`
  | `${typeof INVALIDATION_ID}:rewatching:${RewatchingType}`
  | `${typeof INVALIDATION_ID}:hide_recommended:${MediaType}`;

type TypeDataMap = {
  'auth': null;
  'rated': TargetMediaType;
  'mark_as_watched': TargetMediaType;
  'watchlisted': TargetMediaType;
  'dropped': MediaType;
  'restored': 'show';
  'hide_progress': null;
  'listed': string | number | null;
  'user': UserType;
  'favorited': MediaType;
  'list': ListType;
  'reacted': null;
  'commented': string;
  'commented_in': string;
  'rewatching': RewatchingType;
  'hide_recommended': MediaType;
};

export function invalidationId(key?: string) {
  return `${INVALIDATION_ID}:${key ?? ''}` as const;
}

// FIXME add support for more targeted invalidations, e.g. list_id:movie
function buildInvalidationKey<T extends keyof TypeDataMap>(
  key: T,
  data?: TypeDataMap[T],
): InvalidateActionOptions {
  if (data != null) {
    return invalidationId(`${key}:${data}`) as InvalidateActionOptions;
  }

  return invalidationId(`${key}`) as InvalidateActionOptions;
}

export const InvalidateAction = {
  Auth: buildInvalidationKey('auth'),

  Rated: (type: TargetMediaType) => buildInvalidationKey('rated', type),

  MarkAsWatched: (type: TargetMediaType) =>
    buildInvalidationKey('mark_as_watched', type),

  Watchlisted: (type: TargetMediaType) =>
    buildInvalidationKey('watchlisted', type),
  Listed: buildInvalidationKey('listed'),
  ListedIn: (listId: string | number) => buildInvalidationKey('listed', listId),

  Drop: (type: MediaType) => buildInvalidationKey('dropped', type),

  Restore: buildInvalidationKey('restored', 'show'),

  HideProgress: buildInvalidationKey('hide_progress'),

  User: {
    Avatar: buildInvalidationKey('user', 'avatar'),
    CoverImage: buildInvalidationKey('user', 'cover'),
    Settings: buildInvalidationKey('user', 'settings'),
  },

  Favorited: (type: MediaType) => buildInvalidationKey('favorited', type),

  List: {
    Edited: buildInvalidationKey('list', 'edited'),
    Deleted: buildInvalidationKey('list', 'deleted'),
    Created: buildInvalidationKey('list', 'created'),
    Like: buildInvalidationKey('list', 'like'),
  },

  Reacted: buildInvalidationKey('reacted'),

  // A change of the number of comments on one title.
  Commented: (title: TitleAddress) =>
    buildInvalidationKey('commented', toTitlePath(title)),
  // A change of the number of comments on an episode of one season.
  CommentedIn: ({ slug, season }: { slug: string; season: number }) =>
    buildInvalidationKey('commented_in', toShowPath({ slug, season })),

  Rewatching: (type: RewatchingType) =>
    buildInvalidationKey('rewatching', type),

  HideRecommended: (type: MediaType) =>
    buildInvalidationKey('hide_recommended', type),
};
