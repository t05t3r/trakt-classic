import { renderComponent } from '$test/beds/component/renderComponent.ts';
import TagPairHost from '$test/beds/badges/TagPairHost.svelte';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

describe('component: TagPair', () => {
  const pair = () => screen.getByTestId('pair');

  // The corners and the shared border are CSS keyed on each tag's place among the children.
  it.each([
    { kind: 'two tags', rating: 8, colors: ['watched', 'rating'] },
    { kind: 'a tag alone', rating: undefined, colors: ['watched'] },
  ])(
    'should hold $kind as its only children, in order',
    ({ rating, colors }) => {
      render(TagPairHost, { props: { rating } });

      const tags = [...pair().children];

      expect(pair()).toHaveClass('trakt-tag-pair');
      expect(tags.map((tag) => tag.getAttribute('data-color'))).toEqual(colors);
      tags.forEach((tag) => expect(tag).toHaveClass('trakt-tag'));
    },
  );

  it('should carry the one tooltip of its tags', async () => {
    stubClientRects();
    renderComponent(TagPairHost, { props: { rating: 8 } });

    expect(await hoverTooltipLines(pair())).toEqual(['30 / 36 episodes']);
  });
});
