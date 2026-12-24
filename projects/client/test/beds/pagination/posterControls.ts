import type { NumberedPoster } from '$test/beds/pagination/numberedPosters.ts';
import { createRawSnippet } from 'svelte';

// Draws a numbered poster as two buttons, "Watch N" and "List N".
export const posterControls = createRawSnippet(
  (poster: () => NumberedPoster) => ({
    render: () =>
      `<div><button>Watch ${poster().id}</button><button>List ${poster().id}</button></div>`,
  }),
);
