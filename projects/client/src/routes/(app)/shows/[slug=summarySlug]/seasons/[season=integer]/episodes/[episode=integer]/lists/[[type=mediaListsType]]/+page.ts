import { load as titleLoad } from '../../+page.ts';

export const ssr = false;

// The title's own page loads what this page heads with.
export const load = titleLoad;
