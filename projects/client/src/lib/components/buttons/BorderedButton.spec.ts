import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { describeSharedButton } from '$test/beds/buttons/describeSharedButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import BorderedButton from './BorderedButton.svelte';

const NAME = 'component: BorderedButton';

describeSharedButton({
  name: NAME,
  renderButton: (props) => renderComponent(BorderedButton, { props }),
});

describe(NAME, () => {
  const button = () => screen.getByRole('button', { name: 'React' });

  it('should be named by its text alone, with no tooltip', () => {
    render(BorderedButton, { props: { label: 'React' } });

    expect(button()).toHaveTextContent(/^React$/);
    expect(button()).not.toHaveAttribute('aria-label');
    expect(readHint(button())).toBeUndefined();
  });

  it.each(
    [
      { glyphColor: undefined, drawn: 'count' },
      { glyphColor: 'count', drawn: 'count' },
      { glyphColor: 'help', drawn: 'help' },
    ] as const,
  )(
    'should draw its glyph before its text, hidden from assistive technology, in the $drawn colour given $glyphColor',
    ({ glyphColor, drawn }) => {
      render(BorderedButton, {
        props: { label: 'React', glyph: glyphSnippet, glyphColor },
      });

      const glyph = button().firstElementChild;

      expect(glyph?.querySelector('svg')).toHaveClass('glyph');
      expect(glyph).toHaveAttribute('aria-hidden', 'true');
      expect(glyph).toHaveAttribute('data-color', drawn);
      expect(button()).toHaveClass('has-glyph');
      expect(button()).toHaveTextContent(/^React$/);
    },
  );

  it('should draw its text alone without a glyph', () => {
    render(BorderedButton, { props: { label: 'React' } });

    expect(button().querySelector('[data-color]')).toBeNull();
    expect(button()).not.toHaveClass('has-glyph');
  });

  // The hiding is CSS keyed on this class.
  it.each([
    { isLabelHiddenOnPhone: true, isMarked: true },
    { isLabelHiddenOnPhone: undefined, isMarked: false },
  ])(
    'should keep its text for a screen reader, marked as hidden on a phone: $isMarked',
    ({ isLabelHiddenOnPhone, isMarked }) => {
      render(BorderedButton, {
        props: { label: 'React', glyph: glyphSnippet, isLabelHiddenOnPhone },
      });

      expect(button()).toHaveTextContent(/^React$/);
      expect(button().classList.contains('is-label-hidden-on-phone')).toBe(
        isMarked,
      );
    },
  );
});
