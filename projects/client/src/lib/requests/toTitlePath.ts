import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { toShowPath } from './_internal/toShowPath.ts';

// The API's path of a title of any type.
export function toTitlePath(title: TitleAddress): string {
  return title.type === 'movie'
    ? `/movies/${encodeURIComponent(title.slug)}`
    : toShowPath(title);
}
