import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ArtCornerTag from './ArtCornerTag.svelte';

describe('component: ArtCornerTag', () => {
  it('should render its children inside the corner tag', () => {
    const { container } = render(ArtCornerTag, {
      props: { children: glyphSnippet },
    });

    expect(container.querySelector('.trakt-art-corner-tag > svg.glyph'))
      .toBeInTheDocument();
  });
});
