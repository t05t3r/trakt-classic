// @vitest-environment node
import {
  type NumberedPoster,
  numberedPosters,
} from '$test/beds/pagination/numberedPosters.ts';
import { numberedRowReveal } from '$test/beds/pagination/numberedRowReveal.ts';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import RowRevealGrid from './RowRevealGrid.svelte';

// The node environment has no DOM to query, so the buttons are read off the markup.
const buttonTexts = (body: string): ReadonlyArray<string> =>
  Array.from(
    body.matchAll(/<button\b[^>]*>(.*?)<\/button>/gs),
    ([, inner]) => (inner ?? '').replace(/<[^>]*>/g, '').trim(),
  );

describe('component: RowRevealGrid on the server', () => {
  it('should draw its navigator with its cells', () => {
    const { body } = render(RowRevealGrid<NumberedPoster>, {
      props: {
        ...numberedRowReveal({ items: numberedPosters(18) }),
        rowCount: 2,
      },
    });

    expect(body).toContain('Poster 1');
    expect(body).toContain('trakt-load-more');
    expect(buttonTexts(body)).toEqual(['less', 'more']);
  });
});
