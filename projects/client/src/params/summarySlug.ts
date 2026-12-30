import { isSummarySlug } from '$lib/utils/url/isSummarySlug.ts';
import type { ParamMatcher } from '@sveltejs/kit';

export const match: ParamMatcher = isSummarySlug;
