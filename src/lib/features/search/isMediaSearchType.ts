import type {
  MediaSearchType,
  SearchType,
} from '$lib/requests/models/SearchType.ts';

export function isMediaSearchType(type: SearchType): type is MediaSearchType {
  return type !== 'people' && type !== 'lists';
}
