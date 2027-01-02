import IconCheck from '@tabler/icons-svelte/icons/check';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import Tag from './Tag.svelte';

const children = createRawSnippet(() => ({
  render: () => '<b>88% Watched</b>',
}));

describe('component: Tag', () => {
  const tag = () => screen.getByText('88% Watched').parentElement;

  it('should draw its glyph before its text, hidden from assistive technology', () => {
    render(Tag, { props: { color: 'watched', icon: IconCheck, children } });

    const glyph = tag()?.firstElementChild;

    expect(tag()).toHaveTextContent(/^88% Watched$/);
    expect(glyph).toHaveClass('tabler-icon-check');
    expect(glyph).toHaveAttribute('aria-hidden', 'true');
  });

  it.each(
    [
      'watched',
      'completed',
      'rating',
      'spoilers',
      'op',
      'neutral',
    ] as const,
  )('should carry the %s colour', (color) => {
    render(Tag, { props: { color, icon: IconCheck, children } });

    expect(tag()).toHaveClass('trakt-tag');
    expect(tag()).toHaveAttribute('data-color', color);
  });
});
