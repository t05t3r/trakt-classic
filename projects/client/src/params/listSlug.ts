import { isTraktSlug } from '$lib/utils/url/isTraktSlug.ts';
import type { ParamMatcher } from '@sveltejs/kit';

export const match: ParamMatcher = isTraktSlug;
