import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { render } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import HeroTag from './HeroTag.svelte';

const CREDITS = {
  type: 'credits',
  text: 'Post Credits',
  tooltip: 'A scene after the credits',
} as const;

const tagIn = (container: HTMLElement) =>
  assertDefined(container.querySelector<HTMLElement>('.trakt-hero-tag'));

describe('component: HeroTag', () => {
  it('should show its text and carry its type for the colour', () => {
    const { container } = render(HeroTag, {
      props: { type: 'series_premiere', text: 'Series Premiere' },
    });

    expect(tagIn(container)).toHaveTextContent(/^Series Premiere$/);
    expect(tagIn(container)).toHaveAttribute('data-type', 'series_premiere');
  });

  it('should cut a long role, in full in its text', () => {
    const role = 'Executive Producer, Director, Writer';
    const { container } = render(HeroTag, {
      props: { type: 'role', text: role },
    });

    expect(tagIn(container)).toHaveAttribute('data-type', 'role');
    expect(tagIn(container)).toHaveClass('ellipsis');
    expect(tagIn(container)).toHaveTextContent(role);
  });

  it.each([
    { type: 'series_premiere', text: 'Series Premiere' } as const,
    CREDITS,
  ])(
    'should cut no $type tag',
    (props) => {
      const { container } = render(HeroTag, { props });

      expect(tagIn(container)).not.toHaveClass('ellipsis');
    },
  );

  it('should show no tooltip without one', () => {
    const { container } = render(HeroTag, {
      props: { type: 'series_premiere', text: 'Series Premiere' },
    });

    expect(readHint(tagIn(container))).toBeUndefined();
  });

  it('should open its tooltip on a mouse hover', async () => {
    stubClientRects();
    const { container } = renderComponent(HeroTag, { props: CREDITS });

    expect(await hoverTooltipLines(tagIn(container)))
      .toEqual(['A scene after the credits']);
  });

  it("should hold the tooltip's sentence, a space after its text", () => {
    const { container } = render(HeroTag, { props: CREDITS });

    expect(tagIn(container))
      .toHaveTextContent(/^Post Credits A scene after the credits$/);
    expect(tagIn(container).querySelector('.tag-tooltip'))
      .toHaveTextContent(/^A scene after the credits$/);
  });

  it('should add no tab stop', async () => {
    const { container } = render(HeroTag, { props: CREDITS });

    await userEvent.tab();

    expect(tagIn(container)).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });
});
