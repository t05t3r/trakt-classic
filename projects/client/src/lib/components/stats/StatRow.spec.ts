import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import StatRow from './StatRow.svelte';

describe('component: StatRow', () => {
  it('should lay out what it is given as one row of stats', () => {
    const { container } = render(StatRow, {
      props: { children: glyphSnippet },
    });

    expect(container.querySelector('.trakt-stat-row > .glyph'))
      .toBeInTheDocument();
  });
});
