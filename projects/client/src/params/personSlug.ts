import { isTraktSlug } from '$lib/utils/url/isTraktSlug.ts';
import type { ParamMatcher } from '@sveltejs/kit';

// Trakt's API answers a list under each of these words, never a person.
const LIST_SEGMENTS: ReadonlySet<string> = new Set(['this_month', 'updates']);

export const match: ParamMatcher = (param) =>
  isTraktSlug(param) && !LIST_SEGMENTS.has(param);
