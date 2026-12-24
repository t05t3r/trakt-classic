import {
  type SearchType,
  SearchTypeSchema,
} from '$lib/requests/models/SearchType.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

// The type a results page shows, or undefined on any other page.
export function toSearchPathType(pathname: string): SearchType | undefined {
  return SearchTypeSchema.options
    .find((type) => UrlBuilder.search({ type }) === pathname);
}
