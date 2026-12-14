import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import WatchedFade from './WatchedFade.svelte';

const children = createRawSnippet(() => ({
  render: () => '<a href="/movies/heretic-2024">Heretic</a>',
}));

function renderFade(isFaded: boolean) {
  const { container } = render(WatchedFade, { props: { isFaded, children } });

  return container.querySelector('.trakt-watched-fade');
}

describe('component: WatchedFade', () => {
  it('should wrap its content', () => {
    const fade = renderFade(false);

    expect(fade).toContainElement(
      screen.getByRole('link', { name: 'Heretic' }),
    );
  });

  // The fade, and its lift under the focus or a hover, are CSS keyed on this class.
  it('should mark faded content', () => {
    expect(renderFade(true)).toHaveClass('is-faded');
  });

  it('should leave content it does not fade unmarked', () => {
    expect(renderFade(false)).not.toHaveClass('is-faded');
  });
});
