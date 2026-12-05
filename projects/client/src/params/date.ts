import { parseDateOnly } from '$lib/utils/date/parseDateOnly.ts';
import type { ParamMatcher } from '@sveltejs/kit';

export const match: ParamMatcher = (param) =>
  parseDateOnly(param) !== undefined;
