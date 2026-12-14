import type { NumberedPoster } from '$test/beds/pagination/numberedPosters.ts';
import { createRawSnippet } from 'svelte';

// Draws a numbered poster as its "Poster N" label.
export const posterItem = createRawSnippet((poster: () => NumberedPoster) => ({
  render: () => `<span>Poster ${poster().id}</span>`,
}));
