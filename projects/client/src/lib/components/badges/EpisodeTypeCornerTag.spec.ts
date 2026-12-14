import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import EpisodeTypeCornerTag from './EpisodeTypeCornerTag.svelte';

describe('component: EpisodeTypeCornerTag', () => {
  it("should tag the art's corner with a premiere or finale", () => {
    const { container } = render(EpisodeTypeCornerTag, {
      props: { type: 'season_finale' },
    });

    expect(
      container.querySelector('.trakt-art-corner-tag .trakt-episode-type-tag'),
    ).toHaveTextContent(/^Season Finale$/);
  });

  it.each([
    { label: 'a standard episode', type: 'standard' as const },
    { label: 'no type', type: undefined },
  ])('should draw no corner tag for $label', ({ type }) => {
    const { container } = render(EpisodeTypeCornerTag, { props: { type } });

    expect(container.querySelector('.trakt-art-corner-tag')).toBeNull();
  });
});
